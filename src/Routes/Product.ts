import { Router, Request, Response } from "express"
import Product from "../models/Product";
const productRouter = Router()

export const products = [
  {
    id: 1,
    name: "Wireless Bluetooth Headphones",
    slug: "wireless-bluetooth-headphones",
    description:
      "Premium wireless headphones with noise cancellation and crystal-clear sound.",
    price: 85000,
    discountPrice: 69999,
    category: "Electronics",
    brand: "SoundPro",
    sku: "ELEC-001",
    stock: 45,
    rating: 4.8,
    reviews: 124,
    images: ["/images/headphones-1.jpg", "/images/headphones-2.jpg"],
    colors: ["Black", "White", "Blue"],
    isFeatured: true,
    isAvailable: true,
    createdAt: "2026-10-01T10:00:00Z",
  },
  {
    id: 2,
    name: "Classic Leather Backpack",
    slug: "classic-leather-backpack",
    description:
      "A stylish and durable leather backpack suitable for work, school, and travel.",
    price: 55000,
    discountPrice: null,
    category: "Fashion",
    brand: "UrbanStyle",
    sku: "FAS-002",
    stock: 28,
    rating: 4.5,
    reviews: 86,
    images: ["/images/backpack-1.jpg", "/images/backpack-2.jpg"],
    colors: ["Brown", "Black"],
    isFeatured: true,
    isAvailable: true,
    createdAt: "2026-10-03T12:30:00Z",
  },
  {
    id: 3,
    name: "Smart Fitness Watch",
    slug: "smart-fitness-watch",
    description:
      "Track your daily activities, heart rate, sleep patterns, and fitness goals.",
    price: 120000,
    discountPrice: 99999,
    category: "Electronics",
    brand: "FitTech",
    sku: "ELEC-003",
    stock: 12,
    rating: 4.7,
    reviews: 203,
    images: ["/images/watch-1.jpg", "/images/watch-2.jpg"],
    colors: ["Black", "Silver", "Rose Gold"],
    isFeatured: true,
    isAvailable: true,
    createdAt: "2026-10-05T09:15:00Z",
  },
  {
    id: 4,
    name: "Minimalist Ceramic Coffee Mug",
    slug: "minimalist-ceramic-coffee-mug",
    description:
      "Elegant ceramic coffee mug with a comfortable handle and modern design.",
    price: 8500,
    discountPrice: null,
    category: "Home & Kitchen",
    brand: "HomeEssentials",
    sku: "HOM-004",
    stock: 100,
    rating: 4.3,
    reviews: 52,
    images: ["/images/mug-1.jpg", "/images/mug-2.jpg"],
    colors: ["White", "Beige", "Black"],
    isFeatured: false,
    isAvailable: true,
    createdAt: "2026-10-07T14:00:00Z",
  },
  {
    id: 5,
    name: "Men's Casual Sneakers",
    slug: "mens-casual-sneakers",
    description:
      "Comfortable everyday sneakers with a lightweight sole and breathable material.",
    price: 45000,
    discountPrice: 38000,
    category: "Footwear",
    brand: "StepUp",
    sku: "FOO-005",
    stock: 0,
    rating: 4.6,
    reviews: 167,
    images: ["/images/sneakers-1.jpg", "/images/sneakers-2.jpg"],
    colors: ["White", "Black", "Grey"],
    sizes: [40, 41, 42, 43, 44],
    isFeatured: false,
    isAvailable: false,
    createdAt: "2026-10-09T16:45:00Z",
  },
  {
    id: 6,
    name: "Portable Power Bank 20000mAh",
    slug: "portable-power-bank-20000mah",
    description:
      "High-capacity fast-charging power bank for smartphones and other devices.",
    price: 32000,
    discountPrice: 27500,
    category: "Electronics",
    brand: "PowerMax",
    sku: "ELEC-006",
    stock: 65,
    rating: 4.9,
    reviews: 312,
    images: ["/images/powerbank-1.jpg", "/images/powerbank-2.jpg"],
    colors: ["Black", "White"],
    isFeatured: true,
    isAvailable: true,
    createdAt: "2026-10-11T11:20:00Z",
  },
  {
    id: 7,
    name: "Luxury Skincare Gift Set",
    slug: "luxury-skincare-gift-set",
    description:
      "A complete skincare collection designed to keep your skin hydrated and refreshed.",
    price: 65000,
    discountPrice: 58000,
    category: "Beauty",
    brand: "GlowNaturals",
    sku: "BEA-007",
    stock: 19,
    rating: 4.4,
    reviews: 94,
    images: ["/images/skincare-1.jpg", "/images/skincare-2.jpg"],
    colors: [],
    isFeatured: false,
    isAvailable: true,
    createdAt: "2026-10-13T08:30:00Z",
  },
  {
    id: 8,
    name: "Adjustable Office Chair",
    slug: "adjustable-office-chair",
    description:
      "Ergonomic office chair with lumbar support, adjustable height, and breathable mesh.",
    price: 185000,
    discountPrice: 159000,
    category: "Furniture",
    brand: "ComfortSpace",
    sku: "FUR-008",
    stock: 8,
    rating: 4.7,
    reviews: 71,
    images: ["/images/chair-1.jpg", "/images/chair-2.jpg"],
    colors: ["Black", "Grey"],
    isFeatured: true,
    isAvailable: true,
    createdAt: "2026-10-15T13:10:00Z",
  },
];

productRouter.get('/products', async (req: Request, res: Response) => {
  try {
    const category = req.query.category
    // GET /products?category=Electronics filters by category
    const where = typeof category === "string" ? { category } : {}
    const allProducts = await Product.findAll({ where, order: [["id", "ASC"]] })

    res.status(200).json({
      message: category
        ? `Products in category -- ${category} retrieved successfully`
        : "Products retrieved successfully",
      count: allProducts.length,
      data: allProducts
    })
  } catch (error: any) {
    console.log("Error fetching products", error)
    res.status(500).json({ message: "Error fetching products", error: error.message })
  }
})

productRouter.get('/health', (req: Request, res: Response) => {
  res.json({ message: "Health check successful" })
})

productRouter.get('/products/:id', async (req: Request, res: Response) => {
  const productId = Number(req.params.id)

  if (!Number.isInteger(productId) || productId <= 0) {
    res.status(400).json({ message: `Invalid product id -- ${req.params.id}` })
    return
  }

  try {
    const foundProduct = await Product.findByPk(productId)

    if (!foundProduct) {
      res.status(404).json({ message: `Product with id - ${productId} not found` })
      return
    }

    res.status(200).json({
      message: `Product with id - ${productId} retrieved successfully`,
      data: foundProduct
    })
  } catch (error: any) {
    console.log("Error fetching product", error)
    res.status(500).json({ message: "Error fetching product", error: error.message })
  }
});
// productRouter.get('/products',(req:Request, res:Response) => {
//     res.json({product: "Basketball",
//              price:"$21.20",
//              rating:"5",
//     })
// }) 
productRouter.post("/product", async(req:Request,res: Response)=>{
  try {
    const newProduct = await Product.create(req.body)
    res.status(201).json({message: "Product added successfully", data: newProduct})
  } catch (error: any) {
    console.log("Error creating product", error)
    if (error.name === "SequelizeValidationError" || error.name === "SequelizeUniqueConstraintError") {
      res.status(400).json({
        message: "Invalid product data",
        errors: error.errors?.map((e: any) => e.message)
      })
      return
    }
    res.status(500).json({message: "Error creating product", error: error.message})
  }
})

export default productRouter

