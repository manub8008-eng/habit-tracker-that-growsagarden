const baseUrl = "http://localhost:3000";
const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const email = `api-test-${unique}@example.com`;

let passed = 0;
let failed = 0;
let habitId: string | null = null;

function pass(label: string) {
  passed += 1;
  console.log(`PASS ${label}`);
}

function fail(label: string, detail: unknown) {
  failed += 1;
  console.log(`FAIL ${label}`);
  console.error(detail);
}

async function readJson(response: Response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Response was not JSON: ${text}`);
  }
}

async function request(
  path: string,
  options: RequestInit = {},
  cookie?: string,
) {
  const headers = new Headers(options.headers);
  if (cookie) headers.set("Cookie", cookie);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  const body = await readJson(response);
  return { response, body };
}

async function run() {
  try {
    console.log("Starting API verification...\n");

    const register = await request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name: "API Test User",
        email,
        password: "test1234",
      }),
    });

    if (register.response.status !== 201) {
      fail("Register unique test user", register.body);
    } else {
      pass("Register unique test user");
    }

    const setCookie = register.response.headers.get("set-cookie");
    const cookie = setCookie?.split(";", 1)[0];

    if (!cookie?.startsWith("session=")) {
      fail("Capture session cookie", "Set-Cookie header was missing");
      throw new Error("Session cookie was not returned");
    }
    pass("Capture session cookie");

    const me = await request("/api/auth/me", {}, cookie);
    if (me.response.status === 200 && me.body?.user?.email === email) {
      pass("GET /api/auth/me");
    } else {
      fail("GET /api/auth/me", { status: me.response.status, body: me.body });
    }

    const create = await request("/api/habits", {
      method: "POST",
      body: JSON.stringify({
        title: "Drink 2L Water",
        description: "Drink two litres of water",
        category: "health",
        color: "#10b981",
        icon: "droplet",
      }),
    }, cookie);

    habitId = create.body?.habit?.id;
    if (
      create.response.status === 201 &&
      habitId &&
      create.body.habit.title === "Drink 2L Water"
    ) {
      pass("Create Drink 2L Water habit");
    } else {
      fail("Create Drink 2L Water habit", {
        status: create.response.status,
        body: create.body,
      });
    }

    if (!habitId) throw new Error("Habit ID was not returned");

    const dashboard = await request("/api/dashboard", {}, cookie);
    const starterPlant = dashboard.body?.gardenItems?.some(
      (item: { plant?: { name?: string } }) => item.plant?.name === "Sun Sprout",
    );
    const newHabit = dashboard.body?.habits?.some(
      (item: { habit?: { id?: string } }) => item.habit?.id === habitId,
    );

    if (dashboard.response.status === 200 && starterPlant && newHabit) {
      pass("Dashboard contains starter plant and new habit");
    } else {
      fail("Dashboard contains starter plant and new habit", {
        status: dashboard.response.status,
        starterPlant,
        newHabit,
        body: dashboard.body,
      });
    }

    const today = new Date().toISOString().slice(0, 10);
    const complete = await request(
      `/api/habits/${habitId}/toggle`,
      { method: "POST", body: JSON.stringify({ date: today }) },
      cookie,
    );

    if (
      complete.response.status === 200 &&
      complete.body?.completed === true &&
      complete.body?.currentStreak === 1 &&
      complete.body?.gardenUpdate?.growthPoints === 10
    ) {
      pass("Complete habit: streak 1 and growth points 10");
    } else {
      fail("Complete habit: streak 1 and growth points 10", {
        status: complete.response.status,
        body: complete.body,
      });
    }

    const undo = await request(
      `/api/habits/${habitId}/toggle`,
      { method: "POST", body: JSON.stringify({ date: today }) },
      cookie,
    );

    if (
      undo.response.status === 200 &&
      undo.body?.completed === false &&
      undo.body?.currentStreak === 0 &&
      undo.body?.gardenUpdate?.growthPoints === 0
    ) {
      pass("Undo habit: streak 0 and growth points 0");
    } else {
      fail("Undo habit: streak 0 and growth points 0", {
        status: undo.response.status,
        body: undo.body,
      });
    }

    const progress = await request("/api/progress?range=30d", {}, cookie);
    if (progress.response.status === 200 && progress.body) {
      pass("GET /api/progress?range=30d");
    } else {
      fail("GET /api/progress?range=30d", {
        status: progress.response.status,
        body: progress.body,
      });
    }

    const deletion = await request(
      `/api/habits/${habitId}`,
      { method: "DELETE" },
      cookie,
    );

    if (deletion.response.status === 200 && deletion.body?.deleted === true) {
      pass("Delete test habit");
      habitId = null;
    } else {
      fail("Delete test habit", {
        status: deletion.response.status,
        body: deletion.body,
      });
    }
  } catch (error) {
    fail("API verification interrupted", error);
  } finally {
    if (habitId) {
      console.log("INFO Test habit remains; no cleanup cookie is available in this verification run.");
    }
  }

  console.log(`\nVerification summary: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

run();
