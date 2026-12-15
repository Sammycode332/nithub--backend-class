import { Router, Request, Response } from "express"
import { supplier } from "../models/Supplier"

export const supplyRouter = Router()

supplyRouter.post('/suppliers', async (req: Request, res: Response) => {
    const { product_name, quantity, rating } = req.body

    if (typeof product_name !== "string" || product_name.trim() === "") {
        return res.status(400).json({ message: "Product name is required and must be a non-empty string" })
    }
    if (quantity !== undefined) {
        if (!Number.isInteger(quantity) || quantity < 0) {
            return res.status(400).json({ message: "Quantity must be a whole number of 0 or more" })
        }
    }
    if (rating !== undefined) {
        if (!Number.isInteger(rating) || rating < 0 || rating > 5) {
            return res.status(400).json({ message: "Rating must be a whole number from 0 to 5" })
        }
    }

    try {
        const existing = await supplier.findOne({
            where: { product_name: product_name.trim() },
        })
        if (existing) {
            return res.status(409).json({ message: "Product with this name already exists" })
        }

      
        const newSupplier = await supplier.create({
            product_name: product_name.trim(),
            quantity,
            rating,
        })

        
        return res.status(201).json(newSupplier)
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "An unexpected error occurred" })
    }
})

supplyRouter.get('/suppliers/:product_name',async(req:Request,res:Response)=>{
    const {product_name } = req.params
    
    if (typeof product_name !== "string" || product_name.trim() === "") {
        return res.status(400).json({ message: "Product name is required and must be a non-empty string" })
    }
    try{
        const product = await supplier.findOne({
            where: {
                product_name: product_name.trim()
            },
        }
    )
        if(!product){
            return res.status(404).json({message: "Product not found"})
        }
        return res.status(200).json(product)
    }catch(error){
        console.error(error)
        return res.status(500).json({message: "Server Unavailable"})
    }
})

supplyRouter.patch('/suppliers/:product_name',async(req:Request,res:Response)=>{

    const {product_name: currentName} = req.params
    const {product_name,quantity,rating} = req.body

    if (typeof currentName !== "string") {
        return res.status(400).json({ message: "Product name must be a string" })
    }

    if (product_name === undefined && quantity === undefined && rating === undefined) {
    return res.status(400).json({ message: "Nothing to update" })
    }

    if (product_name !== undefined) {
        if (typeof product_name !== "string" || product_name.trim() === "") {
            return res.status(400).json({ message: "Product name must be a non-empty string" })
        }
    }
    if (quantity !== undefined) {
        if (!Number.isInteger(quantity) || quantity < 0) {
            return res.status(400).json({ message: "Quantity must be a whole number of 0 or more" })
        }
    }
    if (rating !== undefined) {
        if (!Number.isInteger(rating) || rating < 0 || rating > 5) {
            return res.status(400).json({ message: "Rating must be a whole number from 0 to 5" })
        }
    }

    try{
        const product = await supplier.findOne({
            where:{
                product_name: currentName.trim()
            } 
        })
        if(!product){
            return res.status(404).json({message: "Product not found"})
        }
        if (product_name !== undefined && product_name.trim()!==currentName.trim()){
            const taken = await supplier.findOne({
                where: {
                    product_name: product_name.trim()
                }
            })
            if(taken){
                return res.status(409).json({message: "Another product already has that name"})
            }
        }
        const updates: Record<string,unknown> = {}
            if(product_name !==undefined){
                updates.product_name = product_name.trim()
            }
            if(quantity !== undefined){
                updates.quantity = quantity
            }
            if(rating !== undefined){
                updates.rating = rating
            }
            product.set(updates)
            await product.save()
            return res.status(200).json({ message: "Product updated", data: product })
    }catch(error){
        console.log(error)
        return res.status(500).json({ message: "Server is not available" })
    }

})
supplyRouter.delete('/suppliers/:product_name',async(req:Request,res:Response)=>{
    const {product_name} = req.params
    if (typeof product_name !== "string" || product_name.trim() === "") {
        return res.status(400).json({ message: "Product name is required and must be a non-empty string" })
    }
    try{
         const deletedCount = await supplier.destroy({
            where: { product_name: product_name.trim() },
        })
        if(deletedCount === 0){
            return res.status(404).json({message: "Product not found"})
        }
        return res.status(200).json({message: "Product deleted"})
    }catch(error){
        console.log(error)
        return res.status(500).json({message: "Server unavailable"})
    }
})