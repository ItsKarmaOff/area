import { describe, it } from "node:test";
import assert from "node:assert";
import request from "supertest";
import app from "../index";

const UserTest = describe("User controller", () => {
  it("GET /users should return a list of users", async () => {
    await request(app)
      .get("/users")
      .expect(200)
      .expect("Content-Type", /json/)
      .expect((res) => {
        assert(Array.isArray(res.body), "Body should be an array");
      });
  });

  it("GET /users/:id should return one user", async () => {
    await request(app)
      .get("/users/68c8149d428d7688e693eb4a")
      .expect(200)
      .expect("Content-Type", /json/);
  });

  it("GET /users/:email/email should return one user", async () => {
    await request(app)
      .get("/users/killian.pluenet@gmail.com/email")
      .expect(200)
      .expect("Content-Type", /json/);
  });

  it("GET /users/:id should return 404 for user if not exist", async () => {
    await request(app).get("/users/1").expect(400);
  });
});

export default UserTest;
