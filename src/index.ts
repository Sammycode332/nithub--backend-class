import express, { Request, Response, NextFunction } from "express"
import { firstMiddleWare, SecondMiddleWare, logger } from "./middlewares"
import { Sequel } from "./config/db"
import productRouter from "./Routes/Product"
import { supplyRouter } from "./Routes/Supplier"
import authRouter from "./Routes/auth"
import adminRouter from "./Routes/admin"
import taskRouter from "./Routes/task"
import { env } from "./config/env"
const app = express()
app.use(express.json())
app.use(logger)
app.use("/", productRouter)
app.use("/api",supplyRouter)
app.use("/auth", authRouter)
app.use("/admin", adminRouter)
app.use("/task",taskRouter)
const PORT = env.PORT


app.get('/users',firstMiddleWare,SecondMiddleWare, (req: Request, res: Response) => {
  console.log("Route handled")  
  res.send("Users joor")
})
app.get('/user', (req: Request, res: Response) => {
    res.status(200).json({message: "Users retrieved succesfully"})
})




// Bad JSON in the request body -> clear JSON error instead of an HTML error page
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ message: "Request body is not valid JSON. Check for extra quotes or backslashes." })
    return
  }
  console.error(err)
  res.status(500).json({ message: "Something went wrong on the server" })
})

app.listen(PORT, async ()=>{
  try{
    await Sequel.authenticate()
    console.log("Db Connected Successfully")
    // Tables are created by migrations (npm run migrate), not by sync()
  }catch(error){
    console.log("There is an error connecting to the database", error)
  }
    console.log(`Server is running on ${PORT}`)
})
