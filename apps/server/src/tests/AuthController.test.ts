import { after, describe, it } from "node:test";
import request from "supertest";
import app from "../index";
import assert from "node:assert";

const testUserEmail = "user.test@example.com";
const testUserPassword = process.env.TESTS_ACCOUNT_PASSWORD;

after(async () => {
  const loginRes = await request(app)
    .post("/login")
    .send({
      email: testUserEmail,
      password: testUserPassword,
    })
    .expect(200);

  const cookies = loginRes.headers["set-cookie"] as unknown as string[] | undefined;
  assert.ok(cookies, "Cookies must be defined");

  const authCookie = cookies.find((cookie: string) => cookie.startsWith("auth="));
  assert.ok(authCookie, "Auth cookie should be defined");

  const token = authCookie.split(";")[0].split("=")[1];
  assert.ok(token, "Token should be defined");

  await request(app)
    .delete('/delete_account')
    .set("Cookie", [`auth=${token}`])
    .expect(200);
});

const AuthTest = describe("Auth controller", () => {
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
    const invalidUser = {
      name: "",
    };

    await request(app).post("/register").send(invalidUser).expect(400);
  });

  it("POST /login should login a new user", async () => {
    const loginUser = {
      email: testUserEmail,
      password: testUserPassword,
    };

    await request(app)
      .post("/login")
      .send(loginUser)
      .expect(200)
      .expect("Content-Type", /json/);

    await request(app)
      .post("/logout")
      .expect(200);
  });

  it("POST /login should return 400 for invalid data", async () => {
    const invalidUser = {
      name: "",
    };

    await request(app).post("/login").send(invalidUser).expect(400);
  });
});

export default AuthTest;
