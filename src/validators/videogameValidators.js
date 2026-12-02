import z from "zod"

const videogameSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "El título no puede estar vacío")
    .max(150, "El título no puede superar los 150 caracteres"),

  year: z
    .coerce
    .number()
    .int("El año de lanzamiento debe ser un número entero")
    .min(1958, "El año debe ser posterior a 1958")
    .max(new Date().getFullYear() + 5, "El año de lanzamiento no puede ser tan futuro"),

  genre: z.enum([
    "acción",
    "aventura",
    "rpg",
    "shooter",
    "deportes",
    "carreras",
    "estrategia",
    "simulación",
    "terror",
    "plataformas",
    "lucha",
    "mundo abierto"
  ], "El género debe estar dentro de las posibilidades"),

  platform: z.enum([
    "PC",
    "PlayStation",
    "Xbox",
    "Nintendo",
    "Mobile",
    "Multiplataforma"
  ], "La plataforma debe estar dentro de las posibilidades")
})

export { videogameSchema }