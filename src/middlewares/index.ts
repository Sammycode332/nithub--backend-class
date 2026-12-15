import { NextFunction, Request, Response } from "express"


export const firstMiddleWare = ((req: Request, res: Response, next: NextFunction) => {
  console.log("First middleware Executed")
  next()
})
export const SecondMiddleWare = ((req: Request, res: Response, next: NextFunction) => {
  console.log("Second middleware Executed")
  next()
})
export const logger = ((req: Request, res: Response, next: NextFunction) => {
  console.log(`${req.url}-----${req.method}------${new Date()}`)
  next()
})