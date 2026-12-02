import { Router } from "express"
import {
  deleteVideogame,
  filterVideogames,
  getVideogames,
  patchVideogame,
  postVideogame
} from "../controllers/videogamesControllers.js"

const videogamesRouter = Router()


videogamesRouter.get("/search", filterVideogames)
videogamesRouter.get("/", getVideogames)
videogamesRouter.post("/", postVideogame)
videogamesRouter.patch("/:id", patchVideogame)
videogamesRouter.delete("/:id", deleteVideogame)

export { videogamesRouter }