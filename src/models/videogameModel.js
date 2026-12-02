import mongoose from "mongoose"

const videogameSchema = new mongoose.Schema({
  title: { type: String, required: true },
  year: { type: Number, required: true },
  genre: { type: String, default: "generico" },
  platform: { type: String, default: "multiplataforma" }
}, {
  versionKey: false
})

const Videogame = mongoose.model("Videogame", videogameSchema)

export { Videogame }