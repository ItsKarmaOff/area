import { describe, it } from "node:test";
import assert from "node:assert";
import request from "supertest";
import app from "../index";

const AuthTest = describe("Auth controller", () => {
  it("POST /register should create a new user", async () => {
    const newUser = {
      name: "John Doe",
      email: "john2@example.com",
      password: "123456",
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
      email: "john@example.com",
      password: "123456",
    };

    await request(app)
      .post("/login")
      .send(loginUser)
      .expect(200)
      .expect("Content-Type", /json/);
  });

  it("POST /login should return 400 for invalid data", async () => {
    const invalidUser = {
      name: "",
    };

    await request(app).post("/login").send(invalidUser).expect(400);
  });
});

export default AuthTest;
