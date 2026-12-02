import { Videogame } from "../models/videogameModel.js"
import { HTTP_MESSAGES } from "../constants/index.js"
import { successResponse, errorResponse } from "../utils/index.js"
import mongoose from "mongoose"
import { videogameSchema } from "../validators/videogameValidators.js"

// ==============================
// FILTRAR VIDEOJUEGOS
// ==============================

const filterVideogames = async (req, res) => {
  try {
    const {
      title,
      genre,
      platform,
      year,
      yearFrom,
      yearTo,
      results,
      offset
    } = req.query

    const filters = {}

    // Filtro por título
    if (title) {
      filters.title = new RegExp(title, "i")
    }

    // Filtro por género
    if (genre) {
      filters.genre = genre
    }

    // Filtro por plataforma
    if (platform) {
      filters.platform = platform
    }

    // Filtro por año exacto
    if (year) {
      filters.year = Number(year)
    }

    // Filtro por rango de años
    if (yearFrom || yearTo) {
      filters.year = {}

      if (yearFrom) {
        filters.year.$gte = Number(yearFrom)
      }

      if (yearTo) {
        filters.year.$lte = Number(yearTo)
      }
    }

    // Paginación
    const limit = results ? Number(results) : 0
    const skip = offset ? Number(offset) : 0

    const videogames = await Videogame.find(filters)
      .limit(limit)
      .skip(skip)

    return res.json(
      successResponse(
        videogames,
        "Videojuegos filtrados con éxito"
      )
    )
  } catch (error) {
    console.log(error)

    return res.status(500).json(
      errorResponse(
        HTTP_MESSAGES.getErrorVideogames,
        error.message
      )
    )
  }
}

// ==============================
// OBTENER TODOS LOS VIDEOJUEGOS
// ==============================

const getVideogames = async (req, res) => {
  try {
    const videogames = await Videogame.find()

    return res.json(
      successResponse(
        videogames,
        "Videojuegos recuperados con éxito"
      )
    )
  } catch (error) {
    console.log(error)

    return res.status(500).json(
      errorResponse(
        HTTP_MESSAGES.getErrorVideogames,
        error.message
      )
    )
  }
}

// ==============================
// CREAR VIDEOJUEGO
// ==============================

const postVideogame = async (req, res) => {
  try {
    const body = req.body

    // Validación con Zod
    const validation = videogameSchema.safeParse(body)

    if (!validation.success) {
      const errors = validation.error.issues.map(e => ({
        origin: e.path[0],
        message: e.message
      }))

      return res.status(400).json(
        errorResponse(
          "Error de validación",
          errors
        )
      )
    }

    // Buscar videojuego existente
    const foundVideogame = await Videogame.findOne({
      title: validation.data.title
    })

    if (foundVideogame) {
      return res.status(409).json(
        errorResponse(
          "El videojuego ya existe en la base de datos"
        )
      )
    }

    // Crear videojuego
    const newVideogame = await Videogame.create(validation.data)

    return res.status(201).json(
      successResponse(
        newVideogame,
        "Videojuego creado exitosamente"
      )
    )
  } catch (error) {
    console.log(error)

    // Error de validación de Mongoose
    if (error.name === "ValidationError") {
      return res.status(400).json(
        errorResponse(
          "Error de validación de Mongoose",
          error.message
        )
      )
    }

    // Error de duplicado
    if (error.code === 11000) {
      return res.status(409).json(
        errorResponse(
          "El videojuego ya existe en la base de datos"
        )
      )
    }

    return res.status(500).json(
      errorResponse(
        HTTP_MESSAGES.createErrorVideogame,
        error.message
      )
    )
  }
}

// ==============================
// ACTUALIZAR VIDEOJUEGO
// ==============================

const patchVideogame = async (req, res) => {
  try {
    const { id } = req.params
    const body = req.body

    // Validar ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json(
        errorResponse(
          "ID inválido, debería ser en formato ObjectId"
        )
      )
    }

    // Validación parcial con Zod
    const validation = videogameSchema.partial().safeParse(body)

    if (!validation.success) {
      const errors = validation.error.issues.map(e => ({
        origin: e.path[0],
        message: e.message
      }))

      return res.status(400).json(
        errorResponse(
          "Error de validación",
          errors
        )
      )
    }

    // Evitar body vacío
    if (Object.keys(validation.data).length === 0) {
      return res.status(400).json(
        errorResponse(
          "Debes enviar al menos un campo para actualizar"
        )
      )
    }

    // Evitar títulos duplicados
    if (validation.data.title) {
      const foundVideogame = await Videogame.findOne({
        title: validation.data.title,
        _id: { $ne: id }
      })

      if (foundVideogame) {
        return res.status(409).json(
          errorResponse(
            "Ya existe otro videojuego con ese título"
          )
        )
      }
    }

    // Actualizar videojuego
    const updatedVideogame = await Videogame.findByIdAndUpdate(
      id,
      validation.data,
      {
        new: true,
        runValidators: true
      }
    )

    if (!updatedVideogame) {
      return res.status(404).json(
        errorResponse(
          "El videojuego no se encuentra en nuestra base de datos"
        )
      )
    }

    return res.json(
      successResponse(
        updatedVideogame,
        "Videojuego actualizado con éxito"
      )
    )
  } catch (error) {
    console.log(error)

    if (error.name === "ValidationError") {
      return res.status(400).json(
        errorResponse(
          "Error de validación de Mongoose",
          error.message
        )
      )
    }

    return res.status(500).json(
      errorResponse(
        HTTP_MESSAGES.patchErrorVideogame,
        error.message
      )
    )
  }
}

// ==============================
// ELIMINAR VIDEOJUEGO
// ==============================

const deleteVideogame = async (req, res) => {
  try {
    const { id } = req.params

    // Validar ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json(
        errorResponse(
          "ID inválido, debería ser en formato ObjectId"
        )
      )
    }

    // Eliminar videojuego
    const deletedVideogame = await Videogame.findByIdAndDelete(id)

    if (!deletedVideogame) {
      return res.status(404).json(
        errorResponse(
          "El videojuego no se encuentra en nuestra base de datos"
        )
      )
    }

    return res.json(
      successResponse(
        deletedVideogame,
        "Videojuego borrado con éxito"
      )
    )
  } catch (error) {
    console.log(error)

    return res.status(500).json(
      errorResponse(
        HTTP_MESSAGES.deleteErrorVideogame,
        error.message
      )
    )
  }
}

// ==============================
// EXPORTACIONES
// ==============================

export {
  filterVideogames,
  getVideogames,
  postVideogame,
  patchVideogame,
  deleteVideogame
}