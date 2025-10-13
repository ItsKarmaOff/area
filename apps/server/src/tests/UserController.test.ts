import { describe, it, beforeAll, expect } from "vitest";
import request from "supertest";
import app from "../index";

let testUserId: string;
let token: string | undefined;
const testUserEmail = "test.user@example.com";
const testUserPassword = process.env.TESTS_ACCOUNT_PASSWORD;

beforeAll(async () => {
  console.log("Before: UserController");

  const loginRes = await request(app)
    .post("/login")
    .send({ email: testUserEmail, password: testUserPassword })
    .expect(200);

  const cookies = loginRes.headers["set-cookie"] as unknown as
    | string[]
    | undefined;
  expect(cookies).toBeDefined();

  const authCookie = cookies?.find((cookie: string) =>
    cookie.startsWith("auth=")
  );
  expect(authCookie).toBeDefined();

  token = authCookie?.split(";")[0].split("=")[1];
  expect(token).toBeDefined();

  const meRes = await request(app)
    .get("/auth/me")
    .set("Cookie", [`auth=${token}`])
    .expect(200);

  testUserId = meRes.body.user._id;
}, 30000);

describe("User controller", () => {
  it("GET /users should return a list of users", async () => {
    const res = await request(app)
      .get("/users")
      .expect(200)
      .expect("Content-Type", /json/);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it("GET /users/:id should return one user", async () => {
    await request(app)
      .get(`/users/${testUserId}`)
      .expect(200)
      .expect("Content-Type", /json/);
  });

  it("GET /users/:email/email should return one user", async () => {
    await request(app)
      .get(`/users/${testUserEmail}/email`)
      .expect(200)
      .expect("Content-Type", /json/);
  });

  it("GET /users/:id should return 422 for invalid id", async () => {
    await request(app).get("/users/invalid_id/email").expect(400);
  });

  it("PUT /users/:email/email should update one user", async () => {
    const updateName = { name: "Updated Name" };
    await request(app)
      .put(`/users/${testUserEmail}/email`)
      .send(updateName)
      .expect(200)
      .expect("Content-Type", /json/);
  });

  /*it("DELETE /users/:email/email should delete one user", async () => {
    try {
      // Re-create user for delete test
      await request(app)
        .post("/register")
        .send({
          email: "delete.user@example.com",
          password: "DeletePassword123",
          name: "Delete User",
        });
      await request(app)
        .delete(`/users/delete.user@example.com/email`)
        .expect(204);
    } catch (error) {
      console.error("Error:", error);
      throw error;
    }
  });*/
});
