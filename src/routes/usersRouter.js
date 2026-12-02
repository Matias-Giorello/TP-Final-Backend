import { Router } from "express"
import { getUsers, registerUser, loginUser } from "../controllers/usersControllers.js"

const usersRouter = Router()

usersRouter.get("/", getUsers)
usersRouter.post("/register", registerUser)
usersRouter.post("/login", loginUser)

export { usersRouter }