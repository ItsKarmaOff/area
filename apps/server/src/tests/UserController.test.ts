import { describe, it, before } from "node:test";
import assert from "node:assert";
import request from "supertest";
import app from "../index";
import { initServer } from "../server";

let testUserId: string;
let token: string;
const testUserEmail = "test.user@example.com";
const testUserPassword = process.env.TESTS_ACCOUNT_PASSWORD;

before(async () => {
  await initServer();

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

  token = authCookie.split(";")[0].split("=")[1];
  assert.ok(token, "Token should be defined");

  const meRes = await request(app)
    .get("/auth/me")
    .set("Cookie", [`auth=${token}`])
    .expect(200);

  testUserId = meRes.body.user._id;
});

const UserTest = describe("User controller", () => {
  it("GET /users should return a list of users", async () => {
    try {
      await request(app)
        .get("/users")
        .expect(200)
        .expect("Content-Type", /json/)
        .expect((res) => {
          assert(Array.isArray(res.body), "Body should be an array");
        });
    } catch (error) {
      console.error("Error:", error);
      throw error;
    }
  });

  it("GET /users/:id should return one user", async () => {
    try {
      await request(app)
        .get(`/users/${testUserId}`)
        .expect(200)
        .expect("Content-Type", /json/);
    } catch (error) {
      console.error("Error:", error);
      throw error;
    }
  });

  it("GET /users/:email/email should return one user", async () => {
    try {
      await request(app)
        .get(`/users/${testUserEmail}/email`)
        .expect(200)
        .expect("Content-Type", /json/);
    } catch (error) {
      console.error("Error:", error);
      throw error;
    }
  });

  it("GET /users/:id should return 422 for user if not exist", async () => {
    try {
      await request(app)
        .get("/users/invalid_id/email")
        .expect(400);
    } catch (error) {
      console.error("Error:", error);
      throw error;
    }
  });

  it("PUT /users/:email/email should update one user", async () => {
    try {
      const updateName = {
        name: "Updated Name",
      };
      await request(app)
        .put(`/users/${testUserEmail}/email`)
        .send(updateName)
        .expect(200)
        .expect("Content-Type", /json/);
      } catch (error) {
      console.error("Error:", error);
      throw error;
    }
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

export default UserTest;
