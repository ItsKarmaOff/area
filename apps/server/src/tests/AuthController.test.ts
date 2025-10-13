import { describe, it, afterAll, expect } from "vitest";
import request from "supertest";
import app from "../index";

const testUserEmail = "user.test@example.com";
const testUserPassword = process.env.TESTS_ACCOUNT_PASSWORD;

afterAll(async () => {
  console.log("After: AuthController");

  const loginRes = await request(app)
    .post("/login")
    .send({
      email: testUserEmail,
      password: testUserPassword,
    })
    .expect(200);

  const cookies = loginRes.headers["set-cookie"] as unknown as
    | string[]
    | undefined;
  expect(cookies).toBeDefined();

  const authCookie = cookies?.find((cookie: string) =>
    cookie.startsWith("auth=")
  );
  expect(authCookie).toBeDefined();

  const token = authCookie?.split(";")[0].split("=")[1];
  expect(token).toBeDefined();

  await request(app)
    .delete("/delete_account")
    .set("Cookie", [`auth=${token}`])
    .expect(200);
}, 30000);

describe("Auth controller", () => {
  it("POST /register should create a new user", async () => {
    const newUser = {
      name: "Example User",
      email: testUserEmail,
      password: testUserPassword,
      role: "basic",
    };

    await request(app)
      .post("/register")
      .send(newUser)
      .expect(201)
      .expect("Content-Type", /json/);
  });

  it("POST /register should return 400 for invalid data", async () => {
    await request(app).post("/register").send({ name: "" }).expect(400);
  });

  it("POST /login should login a new user", async () => {
    await request(app)
      .post("/login")
      .send({ email: testUserEmail, password: testUserPassword })
      .expect(200)
      .expect("Content-Type", /json/);

    await request(app).post("/logout").expect(200);
  });

  it("POST /login should return 400 for invalid data", async () => {
    await request(app).post("/login").send({ name: "" }).expect(400);
  });
});
