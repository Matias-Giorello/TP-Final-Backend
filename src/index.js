import express from "express"
import cors from "cors"
import nodemailer from "nodemailer"
// import { videogamesRouter } from "./routes/videogamesRouter.js"
// import { usersRouter } from "./routes/usersRouter.js"
import { connectMongoDb } from "./config/connectMongoDb.js"
// import { authMiddleware } from "./middleware/authMiddleware.js"
import dotenv from "dotenv"
dotenv.config()

const PORT = process.env.PORT
const URI_LOCAL_DB = process.env.URI_LOCAL_DB
const GMAIL_USER = process.env.GMAIL_USER
const GMAIL_PASS = process.env.GMAIL_PASS

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: GMAIL_USER,
    pass: GMAIL_PASS
  }
})

const sendErrorEmail = async (err, req) => {
  await transporter.sendMail({
    from: '"Alertas API" <api-utn-videogames>',
    to: GMAIL_USER,
    subject: `🚨 Error en la API: ${err.message}`,
    html: `
      <h2>Se detectó un error</h2>
      <p><b>Fecha:</b> ${new Date().toLocaleString("es-AR")}</p>
      <p><b>Ruta:</b> ${req.method} ${req.originalUrl}</p>
      <p><b>Mensaje:</b> ${err.message}</p>
      <pre>${err.stack}</pre>
    `
  })
}

const errorMailMiddleware = (err, req, res, next) => {
  console.log(err)

  sendErrorEmail(err, req).catch(mailError => {
    console.error("No se pudo enviar el email de error", mailError.message)
  })

  if (res.headersSent) return next(err)

  res.status(err.status || 500).json({ error: "Error interno del servidor" })
}

const app = express()
app.use(express.json())
app.use(cors())

app.get("/", (req, res) => {
  try {
    res.json({
      status: {
        ok: true,
        description: "All Systems Operational"
      }
    })
  } catch (error) {
    res.status(500).json({ error: "Nuestros servicios están caidos" })
  }
})

// app.use("/videogames", authMiddleware, videogamesRouter)
// app.use("/users", usersRouter)

app.use(errorMailMiddleware)

app.listen(PORT, () => {
  connectMongoDb(URI_LOCAL_DB)
  console.log(`Servidor en escucha por el puerto http://localhost:${PORT}`)
})