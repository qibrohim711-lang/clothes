import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import { User } from '../models/User';
import { Category } from '../models/Category';
import { Branch } from '../models/Branch';
import { Product } from '../models/Product';
import { Inventory } from '../models/Inventory';
import { Review } from '../models/Review';
import { Order } from '../models/Order';
import { InventoryLog } from '../models/InventoryLog';
import { Discount } from '../models/Discount';
import { Settings } from '../models/Settings';

export const seedDatabase = async (exitOnComplete = true): Promise<void> => {
  try {
    if (mongoose.connection.readyState === 0) {
      console.log('[SEEDER] Connecting to database...');
      await connectDB();
    }

    console.log('[SEEDER] Clearing existing collections...');
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Branch.deleteMany({}),
      Product.deleteMany({}),
      Inventory.deleteMany({}),
      Review.deleteMany({}),
      Order.deleteMany({}),
      InventoryLog.deleteMany({}),
      Discount.deleteMany({}),
      Settings.deleteMany({}),
    ]);

    console.log('[SEEDER] Seeding Users...');
    // Create users one by one to trigger bcrypt pre-save middleware
    const superAdmin = await User.create({
      firstName: 'Admin',
      lastName: 'System',
      email: 'admin@stylestore.uz',
      phone: '+998901112233',
      password: 'Admin123!',
      role: 'super_admin',
      isActive: true,
    });

    const branchAdmin = await User.create({
      firstName: 'Farhod',
      lastName: 'Aliyev',
      email: 'branch@stylestore.uz',
      phone: '+998902223344',
      password: 'Branch123!',
      role: 'branch_admin',
      isActive: true,
    });

    const warehouseManager = await User.create({
      firstName: 'Dilshod',
      lastName: 'Karimov',
      email: 'warehouse@stylestore.uz',
      phone: '+998903334455',
      password: 'Warehouse123!',
      role: 'warehouse_manager',
      isActive: true,
    });

    const customer = await User.create({
      firstName: 'Aziz',
      lastName: 'Rahimov',
      email: 'user@stylestore.uz',
      phone: '+998904445566',
      password: 'User123!',
      role: 'customer',
      address: 'Amir Temur Avenue 108, Apt 14',
      city: 'Tashkent',
      isActive: true,
    });

    const customer2 = await User.create({
      firstName: 'Malika',
      lastName: 'Tursunova',
      email: 'malika@stylestore.uz',
      phone: '+998905556677',
      password: 'User123!',
      role: 'customer',
      address: 'Oybek Street 24, Apt 8',
      city: 'Tashkent',
      isActive: true,
    });

    const customer3 = await User.create({
      firstName: 'Sardor',
      lastName: 'Kamilov',
      email: 'sardor@stylestore.uz',
      phone: '+998906667788',
      password: 'User123!',
      role: 'customer',
      address: 'Nukus Street 71',
      city: 'Tashkent',
      isActive: true,
    });

    console.log(`[SEEDER] Seeded 6 Users (super_admin, branch_admin, warehouse_manager, 3 customers).`);

    console.log('[SEEDER] Seeding Branches...');
    const branches = await Branch.insertMany([
      {
        name: 'STYLESTORE Tashkent City Flagship',
        address: 'Amir Temur Avenue 45, Tashkent',
        phone: '+998 71 200 11 22',
        workingHours: 'Mon - Sun: 10:00 - 22:00',
        managerId: branchAdmin._id,
        isActive: true,
      },
      {
        name: 'STYLESTORE Samarkand Darvoza',
        address: 'Qoratosh Street 5A, Tashkent',
        phone: '+998 71 205 33 44',
        workingHours: 'Mon - Sun: 10:00 - 23:00',
        managerId: null,
        isActive: true,
      },
      {
        name: 'STYLESTORE Magic City Atelier',
        address: 'Babur Street 174, Tashkent',
        phone: '+998 71 210 55 66',
        workingHours: 'Mon - Sun: 10:00 - 22:00',
        managerId: null,
        isActive: true,
      },
    ]);

    // Link branch_admin to Flagship branch
    branchAdmin.branchId = branches[0]._id as any;
    await branchAdmin.save();

    const branchMap = {
      b1: branches[0]._id,
      b2: branches[1]._id,
      b3: branches[2]._id,
    };
    console.log(`[SEEDER] Seeded 3 Branches.`);

    console.log('[SEEDER] Seeding Categories...');
    const categoriesData = [
      {
        name: 'Men',
        slug: 'men',
        image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80',
        isActive: true,
      },
      {
        name: 'Women',
        slug: 'women',
        image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80',
        isActive: true,
      },
      {
        name: 'Kids',
        slug: 'kids',
        image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80',
        isActive: true,
      },
      {
        name: 'T-shirts',
        slug: 't-shirts',
        image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=800&q=80',
        isActive: true,
      },
      {
        name: 'Shirts',
        slug: 'shirts',
        image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
        isActive: true,
      },
      {
        name: 'Pants',
        slug: 'pants',
        image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80',
        isActive: true,
      },
      {
        name: 'Jeans',
        slug: 'jeans',
        image: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
        isActive: true,
      },
      {
        name: 'Dresses',
        slug: 'dresses',
        image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80',
        isActive: true,
      },
      {
        name: 'Jackets',
        slug: 'jackets',
        image: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80',
        isActive: true,
      },
      {
        name: 'Shoes',
        slug: 'shoes',
        image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80',
        isActive: true,
      },
      {
        name: 'Accessories',
        slug: 'accessories',
        image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
        isActive: true,
      },
    ];

    const seededCategories = await Category.insertMany(categoriesData);
    const catMap: Record<string, mongoose.Types.ObjectId> = {};
    seededCategories.forEach((cat) => {
      catMap[cat.slug] = cat._id as mongoose.Types.ObjectId;
    });
    console.log(`[SEEDER] Seeded 11 Categories.`);

    console.log('[SEEDER] Seeding Products & Inventory...');
    const rawProducts = [
      {
        name: 'Double-Breasted Wool Overcoat',
        slug: 'double-breasted-wool-overcoat',
        description: 'A timeless silhouette crafted in heavy double-faced Italian wool and cashmere blend for superior warmth and structure.',
        sku: 'ST-OVC-001',
        brand: 'STYLESTORE Atelier',
        categorySlug: 'jackets',
        gender: 'Unisex',
        season: 'Winter',
        price: 495,
        discountPrice: 395,
        images: [
          'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Camel', colorHex: '#C19A6B', size: 'S', sku: 'ST-OVC-CAM-S' },
          { color: 'Camel', colorHex: '#C19A6B', size: 'M', sku: 'ST-OVC-CAM-M' },
          { color: 'Camel', colorHex: '#C19A6B', size: 'L', sku: 'ST-OVC-CAM-L' },
          { color: 'Charcoal', colorHex: '#262626', size: 'M', sku: 'ST-OVC-CHR-M' },
          { color: 'Forest Green', colorHex: '#1E3329', size: 'M', sku: 'ST-OVC-GRN-M' },
        ],
        rating: 4.9,
        reviewCount: 42,
        isNewArrival: false,
        isBestSeller: true,
        inventory: [
          { branchKey: 'b1', color: 'Camel', size: 'S', stock: 4 },
          { branchKey: 'b1', color: 'Camel', size: 'M', stock: 6 },
          { branchKey: 'b1', color: 'Camel', size: 'L', stock: 2 },
          { branchKey: 'b1', color: 'Charcoal', size: 'M', stock: 3 },
          { branchKey: 'b1', color: 'Forest Green', size: 'M', stock: 0 },
          { branchKey: 'b2', color: 'Camel', size: 'M', stock: 5 },
          { branchKey: 'b3', color: 'Camel', size: 'M', stock: 3 },
        ],
      },
      {
        name: 'Pure Mongolian Cashmere Mockneck',
        slug: 'pure-mongolian-cashmere-mockneck',
        description: 'Spun from the softest 2-ply Mongolian cashmere fibers for weightless warmth with a velvety soft hand.',
        sku: 'ST-KNT-002',
        brand: 'STYLESTORE Studio',
        categorySlug: 't-shirts',
        gender: 'Unisex',
        season: 'Autumn',
        price: 280,
        discountPrice: null,
        images: [
          'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Oatmeal', colorHex: '#D7CEC7', size: 'XS', sku: 'ST-CSH-OAT-XS' },
          { color: 'Oatmeal', colorHex: '#D7CEC7', size: 'S', sku: 'ST-CSH-OAT-S' },
          { color: 'Oatmeal', colorHex: '#D7CEC7', size: 'M', sku: 'ST-CSH-OAT-M' },
          { color: 'Black', colorHex: '#111111', size: 'M', sku: 'ST-CSH-BLK-M' },
        ],
        rating: 4.8,
        reviewCount: 35,
        isNewArrival: true,
        isBestSeller: true,
        inventory: [
          { branchKey: 'b1', color: 'Oatmeal', size: 'S', stock: 6 },
          { branchKey: 'b1', color: 'Oatmeal', size: 'M', stock: 8 },
          { branchKey: 'b2', color: 'Oatmeal', size: 'M', stock: 4 },
          { branchKey: 'b3', color: 'Black', size: 'M', stock: 5 },
        ],
      },
      {
        name: 'Hourglass Tailored Wool Blazer',
        slug: 'hourglass-tailored-wool-blazer',
        description: 'Sculpted shoulders with a subtly cinched waist in virgin wool flannel, pick-stitched by Italian tailors.',
        sku: 'ST-BLZ-003',
        brand: 'STYLESTORE Atelier',
        categorySlug: 'jackets',
        gender: 'Women',
        season: 'All-Season',
        price: 420,
        discountPrice: 336,
        images: [
          'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Noir', colorHex: '#1A1A1A', size: 'S', sku: 'ST-BLZ-NOI-S' },
          { color: 'Noir', colorHex: '#1A1A1A', size: 'M', sku: 'ST-BLZ-NOI-M' },
          { color: 'Taupe', colorHex: '#9E9488', size: 'M', sku: 'ST-BLZ-TPE-M' },
        ],
        rating: 4.9,
        reviewCount: 29,
        isNewArrival: false,
        isBestSeller: true,
        inventory: [
          { branchKey: 'b1', color: 'Noir', size: 'S', stock: 4 },
          { branchKey: 'b1', color: 'Noir', size: 'M', stock: 5 },
          { branchKey: 'b2', color: 'Noir', size: 'M', stock: 3 },
          { branchKey: 'b3', color: 'Taupe', size: 'M', stock: 2 },
        ],
      },
      {
        name: 'Siena Calfskin Leather Tote',
        slug: 'siena-calfskin-leather-tote',
        description: 'Vegetable-tanned full-grain Tuscan calfskin leather with hand-painted raw edges and solid brass hardware.',
        sku: 'ST-BAG-004',
        brand: 'STYLESTORE Atelier',
        categorySlug: 'accessories',
        gender: 'Unisex',
        season: 'All-Season',
        price: 390,
        discountPrice: null,
        images: [
          'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Cognac', colorHex: '#8B4513', size: 'One Size', sku: 'ST-BAG-COG-OS' },
          { color: 'Espresso', colorHex: '#2B1B17', size: 'One Size', sku: 'ST-BAG-ESP-OS' },
        ],
        rating: 5.0,
        reviewCount: 23,
        isNewArrival: true,
        isBestSeller: false,
        inventory: [
          { branchKey: 'b1', color: 'Cognac', size: 'One Size', stock: 5 },
          { branchKey: 'b1', color: 'Espresso', size: 'One Size', stock: 3 },
          { branchKey: 'b2', color: 'Cognac', size: 'One Size', stock: 2 },
          { branchKey: 'b3', color: 'Cognac', size: 'One Size', stock: 4 },
        ],
      },
      {
        name: 'Goodyear-Welted Chelsea Boots',
        slug: 'goodyear-welted-chelsea-boots',
        description: 'Hand-burnished French calfskin leather with elasticated side gussets and Vibram rubber-injected soles.',
        sku: 'ST-SHU-005',
        brand: 'STYLESTORE Atelier',
        categorySlug: 'shoes',
        gender: 'Men',
        season: 'Autumn',
        price: 360,
        discountPrice: null,
        images: [
          'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Dark Mocha', colorHex: '#3D2817', size: '41', sku: 'ST-BOT-MOC-41' },
          { color: 'Dark Mocha', colorHex: '#3D2817', size: '42', sku: 'ST-BOT-MOC-42' },
          { color: 'Dark Mocha', colorHex: '#3D2817', size: '43', sku: 'ST-BOT-MOC-43' },
          { color: 'Black Onyx', colorHex: '#121212', size: '42', sku: 'ST-BOT-BLK-42' },
        ],
        rating: 4.8,
        reviewCount: 19,
        isNewArrival: true,
        isBestSeller: false,
        inventory: [
          { branchKey: 'b1', color: 'Dark Mocha', size: '42', stock: 4 },
          { branchKey: 'b2', color: 'Dark Mocha', size: '43', stock: 3 },
          { branchKey: 'b3', color: 'Black Onyx', size: '42', stock: 2 },
        ],
      },
      {
        name: 'Silk Slip Midi Dress',
        slug: 'silk-slip-midi-dress',
        description: 'Cut on the bias from luxurious 22-momme mulberry silk that glides effortlessly across the body.',
        sku: 'ST-DRS-006',
        brand: 'STYLESTORE Studio',
        categorySlug: 'dresses',
        gender: 'Women',
        season: 'Summer',
        price: 240,
        discountPrice: 192,
        images: [
          'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Champagne', colorHex: '#F7E7CE', size: 'XS', sku: 'ST-DRS-CHP-XS' },
          { color: 'Champagne', colorHex: '#F7E7CE', size: 'S', sku: 'ST-DRS-CHP-S' },
          { color: 'Champagne', colorHex: '#F7E7CE', size: 'M', sku: 'ST-DRS-CHP-M' },
          { color: 'Emerald', colorHex: '#046307', size: 'S', sku: 'ST-DRS-EMR-S' },
        ],
        rating: 4.7,
        reviewCount: 31,
        isNewArrival: false,
        isBestSeller: true,
        inventory: [
          { branchKey: 'b1', color: 'Champagne', size: 'S', stock: 5 },
          { branchKey: 'b1', color: 'Champagne', size: 'M', stock: 6 },
          { branchKey: 'b2', color: 'Emerald', size: 'S', stock: 3 },
          { branchKey: 'b3', color: 'Champagne', size: 'S', stock: 2 },
        ],
      },
      {
        name: 'Pleated Wide-Leg Wool Trousers',
        slug: 'pleated-wide-leg-wool-trousers',
        description: 'High-waisted double front-pleated wide trousers in fluid tropical wool with sharp pressed creases.',
        sku: 'ST-TRS-007',
        brand: 'STYLESTORE Atelier',
        categorySlug: 'pants',
        gender: 'Women',
        season: 'Spring',
        price: 260,
        discountPrice: null,
        images: [
          'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Ecru', colorHex: '#F5F5DC', size: 'S', sku: 'ST-TRS-ECR-S' },
          { color: 'Ecru', colorHex: '#F5F5DC', size: 'M', sku: 'ST-TRS-ECR-M' },
          { color: 'Black', colorHex: '#111111', size: 'M', sku: 'ST-TRS-BLK-M' },
        ],
        rating: 4.8,
        reviewCount: 22,
        isNewArrival: true,
        isBestSeller: false,
        inventory: [
          { branchKey: 'b1', color: 'Ecru', size: 'S', stock: 4 },
          { branchKey: 'b2', color: 'Ecru', size: 'M', stock: 6 },
          { branchKey: 'b3', color: 'Black', size: 'M', stock: 3 },
        ],
      },
      {
        name: 'Japanese Selvedge Denim Straight Jeans',
        slug: 'japanese-selvedge-denim-straight-jeans',
        description: '14oz Kuroki Mills unwashed raw selvedge denim woven on antique shuttle looms in Okayama, Japan.',
        sku: 'ST-JNS-008',
        brand: 'STYLESTORE Studio',
        categorySlug: 'jeans',
        gender: 'Men',
        season: 'All-Season',
        price: 220,
        discountPrice: 176,
        images: [
          'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Raw Indigo', colorHex: '#1F2937', size: '30', sku: 'ST-JNS-IND-30' },
          { color: 'Raw Indigo', colorHex: '#1F2937', size: '32', sku: 'ST-JNS-IND-32' },
          { color: 'Raw Indigo', colorHex: '#1F2937', size: '34', sku: 'ST-JNS-IND-34' },
          { color: 'Washed Black', colorHex: '#374151', size: '32', sku: 'ST-JNS-WBL-32' },
        ],
        rating: 4.9,
        reviewCount: 54,
        isNewArrival: false,
        isBestSeller: true,
        inventory: [
          { branchKey: 'b1', color: 'Raw Indigo', size: '32', stock: 7 },
          { branchKey: 'b2', color: 'Raw Indigo', size: '34', stock: 4 },
          { branchKey: 'b3', color: 'Washed Black', size: '32', stock: 3 },
        ],
      },
      {
        name: 'Crisp Poplin Oversized Shirt',
        slug: 'crisp-poplin-oversized-shirt',
        description: 'Woven from 120-thread-count Egyptian Giza cotton for a cool, structured architectural drape.',
        sku: 'ST-SHT-009',
        brand: 'STYLESTORE Studio',
        categorySlug: 'shirts',
        gender: 'Women',
        season: 'Spring',
        price: 180,
        discountPrice: null,
        images: [
          'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Optic White', colorHex: '#FFFFFF', size: 'XS', sku: 'ST-SHT-WHT-XS' },
          { color: 'Optic White', colorHex: '#FFFFFF', size: 'S', sku: 'ST-SHT-WHT-S' },
          { color: 'Optic White', colorHex: '#FFFFFF', size: 'M', sku: 'ST-SHT-WHT-M' },
          { color: 'Sky Blue Stripe', colorHex: '#B0E0E6', size: 'S', sku: 'ST-SHT-BLU-S' },
        ],
        rating: 4.6,
        reviewCount: 18,
        isNewArrival: true,
        isBestSeller: false,
        inventory: [
          { branchKey: 'b1', color: 'Optic White', size: 'S', stock: 6 },
          { branchKey: 'b2', color: 'Optic White', size: 'M', stock: 5 },
          { branchKey: 'b3', color: 'Sky Blue Stripe', size: 'S', stock: 3 },
        ],
      },
      {
        name: 'Minimalist Heavyweight Cotton Tee',
        slug: 'minimalist-heavyweight-cotton-tee',
        description: '300 GSM organic combed cotton jersey with reinforced ribbed collar and boxy modern cut.',
        sku: 'ST-TEE-010',
        brand: 'STYLESTORE Essentials',
        categorySlug: 't-shirts',
        gender: 'Men',
        season: 'Summer',
        price: 75,
        discountPrice: 60,
        images: [
          'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Bone', colorHex: '#E3DAC9', size: 'S', sku: 'ST-TEE-BON-S' },
          { color: 'Bone', colorHex: '#E3DAC9', size: 'M', sku: 'ST-TEE-BON-M' },
          { color: 'Bone', colorHex: '#E3DAC9', size: 'L', sku: 'ST-TEE-BON-L' },
          { color: 'Washed Olive', colorHex: '#556B2F', size: 'M', sku: 'ST-TEE-OLV-M' },
        ],
        rating: 4.8,
        reviewCount: 68,
        isNewArrival: false,
        isBestSeller: true,
        inventory: [
          { branchKey: 'b1', color: 'Bone', size: 'M', stock: 12 },
          { branchKey: 'b2', color: 'Bone', size: 'L', stock: 8 },
          { branchKey: 'b3', color: 'Washed Olive', size: 'M', stock: 6 },
        ],
      },
      {
        name: 'Suede Shearling Aviator Jacket',
        slug: 'suede-shearling-aviator-jacket',
        description: 'Plush Spanish merino lamb shearling lining paired with supple suede outer shell and buckle collar.',
        sku: 'ST-JKT-011',
        brand: 'STYLESTORE Atelier',
        categorySlug: 'jackets',
        gender: 'Men',
        season: 'Winter',
        price: 890,
        discountPrice: 712,
        images: [
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Tobacco Brown', colorHex: '#71503C', size: 'M', sku: 'ST-AVT-TOB-M' },
          { color: 'Tobacco Brown', colorHex: '#71503C', size: 'L', sku: 'ST-AVT-TOB-L' },
        ],
        rating: 5.0,
        reviewCount: 14,
        isNewArrival: true,
        isBestSeller: false,
        inventory: [
          { branchKey: 'b1', color: 'Tobacco Brown', size: 'M', stock: 2 },
          { branchKey: 'b2', color: 'Tobacco Brown', size: 'L', stock: 2 },
          { branchKey: 'b3', color: 'Tobacco Brown', size: 'M', stock: 1 },
        ],
      },
      {
        name: 'Sculptural Gold-Plated Cuff Bracelet',
        slug: 'sculptural-gold-plated-cuff-bracelet',
        description: '18k heavy gold vermeil on recycled sterling silver with an organic hand-hammered fluid finish.',
        sku: 'ST-JWL-012',
        brand: 'STYLESTORE Atelier',
        categorySlug: 'accessories',
        gender: 'Women',
        season: 'All-Season',
        price: 195,
        discountPrice: null,
        images: [
          'https://images.unsplash.com/photo-1611591475850-84c4f9bc2985?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Yellow Gold', colorHex: '#FFD700', size: 'One Size', sku: 'ST-JWL-GLD-OS' },
        ],
        rating: 4.9,
        reviewCount: 16,
        isNewArrival: false,
        isBestSeller: true,
        inventory: [
          { branchKey: 'b1', color: 'Yellow Gold', size: 'One Size', stock: 8 },
          { branchKey: 'b2', color: 'Yellow Gold', size: 'One Size', stock: 5 },
          { branchKey: 'b3', color: 'Yellow Gold', size: 'One Size', stock: 4 },
        ],
      },
      {
        name: 'Organic Cotton Oxford Button-Down',
        slug: 'organic-cotton-oxford-button-down',
        description: 'Substantial basket-weave oxford cloth that softens beautifully with every wash. Mother of pearl buttons.',
        sku: 'ST-SHT-013',
        brand: 'STYLESTORE Essentials',
        categorySlug: 'shirts',
        gender: 'Men',
        season: 'All-Season',
        price: 145,
        discountPrice: null,
        images: [
          'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Oxford Blue', colorHex: '#A0C4E2', size: 'S', sku: 'ST-OXF-BLU-S' },
          { color: 'Oxford Blue', colorHex: '#A0C4E2', size: 'M', sku: 'ST-OXF-BLU-M' },
          { color: 'Oxford Blue', colorHex: '#A0C4E2', size: 'L', sku: 'ST-OXF-BLU-L' },
          { color: 'White', colorHex: '#FFFFFF', size: 'M', sku: 'ST-OXF-WHT-M' },
        ],
        rating: 4.7,
        reviewCount: 38,
        isNewArrival: false,
        isBestSeller: true,
        inventory: [
          { branchKey: 'b1', color: 'Oxford Blue', size: 'M', stock: 7 },
          { branchKey: 'b2', color: 'Oxford Blue', size: 'L', stock: 5 },
          { branchKey: 'b3', color: 'White', size: 'M', stock: 6 },
        ],
      },
      {
        name: 'Italian Leather Penny Loafers',
        slug: 'italian-leather-penny-loafers',
        description: 'Unlined buttery calfskin loafer engineered for immediate barefoot comfort with Blake-stitched soles.',
        sku: 'ST-SHU-014',
        brand: 'STYLESTORE Atelier',
        categorySlug: 'shoes',
        gender: 'Unisex',
        season: 'Spring',
        price: 310,
        discountPrice: 248,
        images: [
          'https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=1200&q=85',
          'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Burgundy', colorHex: '#800020', size: '41', sku: 'ST-LOA-BUR-41' },
          { color: 'Burgundy', colorHex: '#800020', size: '42', sku: 'ST-LOA-BUR-42' },
          { color: 'Black', colorHex: '#111111', size: '42', sku: 'ST-LOA-BLK-42' },
        ],
        rating: 4.8,
        reviewCount: 26,
        isNewArrival: true,
        isBestSeller: false,
        inventory: [
          { branchKey: 'b1', color: 'Burgundy', size: '42', stock: 4 },
          { branchKey: 'b2', color: 'Burgundy', size: '41', stock: 2 },
          { branchKey: 'b3', color: 'Black', size: '42', stock: 3 },
        ],
      },
      {
        name: 'Merino Wool Ribbed Beanie',
        slug: 'merino-wool-ribbed-beanie',
        description: 'Chunky 7-gauge extrafine merino wool watch cap with adjustable turn-up brim for cold city days.',
        sku: 'ST-ACC-015',
        brand: 'STYLESTORE Essentials',
        categorySlug: 'accessories',
        gender: 'Unisex',
        season: 'Winter',
        price: 65,
        discountPrice: null,
        images: [
          'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Melange Grey', colorHex: '#8E9296', size: 'One Size', sku: 'ST-ACC-GRY-OS' },
          { color: 'Oatmeal', colorHex: '#D7CEC7', size: 'One Size', sku: 'ST-ACC-OAT-OS' },
          { color: 'Navy', colorHex: '#000080', size: 'One Size', sku: 'ST-ACC-NVY-OS' },
        ],
        rating: 4.9,
        reviewCount: 47,
        isNewArrival: false,
        isBestSeller: true,
        inventory: [
          { branchKey: 'b1', color: 'Melange Grey', size: 'One Size', stock: 15 },
          { branchKey: 'b2', color: 'Oatmeal', size: 'One Size', stock: 10 },
          { branchKey: 'b3', color: 'Navy', size: 'One Size', stock: 8 },
        ],
      },
      {
        name: 'Kids Organic Cotton Knit Cardigan',
        slug: 'kids-organic-cotton-knit-cardigan',
        description: 'Gentle on sensitive skin, crafted from GOTS certified organic combed cotton with natural shell buttons.',
        sku: 'ST-KID-016',
        brand: 'STYLESTORE Kids',
        categorySlug: 'kids',
        gender: 'Kids',
        season: 'All-Season',
        price: 85,
        discountPrice: 68,
        images: [
          'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Warm Honey', colorHex: '#EBA83A', size: '3-4Y', sku: 'ST-KID-HNY-3Y' },
          { color: 'Warm Honey', colorHex: '#EBA83A', size: '5-6Y', sku: 'ST-KID-HNY-5Y' },
          { color: 'Sage', colorHex: '#77815C', size: '3-4Y', sku: 'ST-KID-SAG-3Y' },
        ],
        rating: 4.8,
        reviewCount: 15,
        isNewArrival: true,
        isBestSeller: false,
        inventory: [
          { branchKey: 'b1', color: 'Warm Honey', size: '3-4Y', stock: 6 },
          { branchKey: 'b2', color: 'Warm Honey', size: '5-6Y', stock: 4 },
          { branchKey: 'b3', color: 'Sage', size: '3-4Y', stock: 5 },
        ],
      },
      {
        name: 'Relaxed Fit Linen Drawstring Pants',
        slug: 'relaxed-fit-linen-drawstring-pants',
        description: 'Airy Normandy flax linen with an elasticated drawstring waistband and deep slash pockets.',
        sku: 'ST-PNT-017',
        brand: 'STYLESTORE Studio',
        categorySlug: 'pants',
        gender: 'Men',
        season: 'Summer',
        price: 165,
        discountPrice: null,
        images: [
          'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Natural Sand', colorHex: '#D2B48C', size: 'S', sku: 'ST-LIN-SND-S' },
          { color: 'Natural Sand', colorHex: '#D2B48C', size: 'M', sku: 'ST-LIN-SND-M' },
          { color: 'Navy', colorHex: '#1B263B', size: 'M', sku: 'ST-LIN-NVY-M' },
        ],
        rating: 4.6,
        reviewCount: 20,
        isNewArrival: false,
        isBestSeller: false,
        inventory: [
          { branchKey: 'b1', color: 'Natural Sand', size: 'M', stock: 7 },
          { branchKey: 'b2', color: 'Navy', size: 'M', stock: 4 },
          { branchKey: 'b3', color: 'Natural Sand', size: 'S', stock: 3 },
        ],
      },
      {
        name: 'Structured Trench Coat with Storm Flap',
        slug: 'structured-trench-coat-with-storm-flap',
        description: 'Water-repellent bonded cotton gabardine, military-inspired storm flap, and horn buckle waist belt.',
        sku: 'ST-TRN-018',
        brand: 'STYLESTORE Atelier',
        categorySlug: 'jackets',
        gender: 'Women',
        season: 'Spring',
        price: 520,
        discountPrice: 416,
        images: [
          'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=1200&q=85',
        ],
        variants: [
          { color: 'Classic Khaki', colorHex: '#C3B091', size: 'S', sku: 'ST-TRN-KHK-S' },
          { color: 'Classic Khaki', colorHex: '#C3B091', size: 'M', sku: 'ST-TRN-KHK-M' },
          { color: 'Black', colorHex: '#111111', size: 'M', sku: 'ST-TRN-BLK-M' },
        ],
        rating: 4.9,
        reviewCount: 33,
        isNewArrival: true,
        isBestSeller: true,
        inventory: [
          { branchKey: 'b1', color: 'Classic Khaki', size: 'S', stock: 5 },
          { branchKey: 'b2', color: 'Classic Khaki', size: 'M', stock: 3 },
          { branchKey: 'b3', color: 'Black', size: 'M', stock: 4 },
        ],
      },
    ];

    let totalInventoryCount = 0;
    const seededProducts: any[] = [];
    for (const item of rawProducts) {
      const categoryId = catMap[item.categorySlug] || catMap['accessories'];

      const product = await Product.create({
        name: item.name,
        slug: item.slug,
        description: item.description,
        sku: item.sku,
        brand: item.brand,
        categoryId,
        gender: item.gender,
        season: item.season,
        price: item.price,
        discountPrice: item.discountPrice,
        images: item.images,
        variants: item.variants,
        rating: item.rating,
        reviewCount: item.reviewCount,
        isNewArrival: item.isNewArrival,
        isBestSeller: item.isBestSeller,
        isActive: true,
      });
      seededProducts.push(product);

      // Insert Inventory records
      const inventoryDocs = item.inventory.map((inv) => ({
        productId: product._id,
        branchId: branchMap[inv.branchKey as 'b1' | 'b2' | 'b3'],
        color: inv.color,
        size: inv.size,
        stock: inv.stock,
        reservedStock: 0,
      }));

      await Inventory.insertMany(inventoryDocs);
      totalInventoryCount += inventoryDocs.length;

      // Seed a sample review for top products
      if (item.rating >= 4.8) {
        await Review.create({
          customerId: customer._id,
          productId: product._id,
          rating: 5,
          comment: `Absolutely exceptional quality from ${item.brand}. The fit and materials exceeded my expectations!`,
        });
      }
    }

    console.log(`[SEEDER] Seeded ${rawProducts.length} Products.`);
    console.log(`[SEEDER] Seeded ${totalInventoryCount} Inventory records across 3 branches.`);

    // Seed Store Settings Singleton
    await Settings.create({
      storeName: 'STYLESTORE',
      logo: '',
      phone: '+998 71 200 11 22',
      email: 'concierge@stylestore.uz',
      address: 'Amir Temur Avenue 45, Tashkent, Uzbekistan',
      deliveryFee: 15,
      freeDeliveryThreshold: 200,
    });
    console.log('[SEEDER] Seeded Default Store Settings.');

    // Seed Automated Discounts (Active, Scheduled, Expired)
    const now = new Date();
    const dayMs = 24 * 60 * 60 * 1000;
    await Discount.insertMany([
      {
        title: 'Autumn Couture Showcase (-15%)',
        type: 'percentage',
        value: 15,
        productIds: seededProducts.slice(0, 3).map((p) => p._id),
        categoryIds: [],
        branchId: null,
        startDate: new Date(now.getTime() - 5 * dayMs),
        endDate: new Date(now.getTime() + 14 * dayMs),
        isActive: true,
      },
      {
        title: 'Winter Capsule VIP Preview (-20%)',
        type: 'percentage',
        value: 20,
        productIds: seededProducts.slice(3, 6).map((p) => p._id),
        categoryIds: [],
        branchId: null,
        startDate: new Date(now.getTime() + 3 * dayMs),
        endDate: new Date(now.getTime() + 25 * dayMs),
        isActive: true,
      },
      {
        title: 'Late Summer Private Archive (-$30)',
        type: 'fixed',
        value: 30,
        productIds: seededProducts.slice(6, 8).map((p) => p._id),
        categoryIds: [],
        branchId: null,
        startDate: new Date(now.getTime() - 30 * dayMs),
        endDate: new Date(now.getTime() - 2 * dayMs),
        isActive: true,
      },
    ]);
    console.log('[SEEDER] Seeded 3 Automated Discount campaigns.');

    // Seed Historical & Today Orders + InventoryLogs for Dashboard Charts & Analytics
    if (seededProducts.length >= 6) {
      const sampleOrdersData = [
        {
          daysAgo: 0,
          cust: customer,
          branch: branches[0],
          prod: seededProducts[0],
          qty: 1,
          status: 'Pending',
          paymentStatus: 'Unpaid',
          deliveryMethod: 'courier',
        },
        {
          daysAgo: 0,
          cust: customer2,
          branch: branches[1],
          prod: seededProducts[2],
          qty: 2,
          status: 'Confirmed',
          paymentStatus: 'Unpaid',
          deliveryMethod: 'pickup',
        },
        {
          daysAgo: 1,
          cust: customer3,
          branch: branches[0],
          prod: seededProducts[1],
          qty: 1,
          status: 'Delivered',
          paymentStatus: 'Paid',
          deliveryMethod: 'courier',
        },
        {
          daysAgo: 2,
          cust: customer,
          branch: branches[2],
          prod: seededProducts[3],
          qty: 1,
          status: 'Delivered',
          paymentStatus: 'Paid',
          deliveryMethod: 'courier',
        },
        {
          daysAgo: 3,
          cust: customer2,
          branch: branches[0],
          prod: seededProducts[4],
          qty: 2,
          status: 'Shipped',
          paymentStatus: 'Unpaid',
          deliveryMethod: 'courier',
        },
        {
          daysAgo: 5,
          cust: customer3,
          branch: branches[1],
          prod: seededProducts[5],
          qty: 1,
          status: 'Delivered',
          paymentStatus: 'Paid',
          deliveryMethod: 'pickup',
        },
        {
          daysAgo: 7,
          cust: customer,
          branch: branches[0],
          prod: seededProducts[6],
          qty: 1,
          status: 'Delivered',
          paymentStatus: 'Paid',
          deliveryMethod: 'courier',
        },
        {
          daysAgo: 10,
          cust: customer2,
          branch: branches[2],
          prod: seededProducts[0],
          qty: 1,
          status: 'Delivered',
          paymentStatus: 'Paid',
          deliveryMethod: 'courier',
        },
        {
          daysAgo: 14,
          cust: customer3,
          branch: branches[0],
          prod: seededProducts[7] || seededProducts[1],
          qty: 2,
          status: 'Delivered',
          paymentStatus: 'Paid',
          deliveryMethod: 'courier',
        },
        {
          daysAgo: 18,
          cust: customer,
          branch: branches[1],
          prod: seededProducts[8] || seededProducts[2],
          qty: 1,
          status: 'Delivered',
          paymentStatus: 'Paid',
          deliveryMethod: 'pickup',
        },
        {
          daysAgo: 22,
          cust: customer2,
          branch: branches[0],
          prod: seededProducts[9] || seededProducts[3],
          qty: 1,
          status: 'Cancelled',
          paymentStatus: 'Unpaid',
          deliveryMethod: 'courier',
        },
        {
          daysAgo: 26,
          cust: customer3,
          branch: branches[2],
          prod: seededProducts[10] || seededProducts[4],
          qty: 2,
          status: 'Delivered',
          paymentStatus: 'Paid',
          deliveryMethod: 'courier',
        },
      ];

      for (let idx = 0; idx < sampleOrdersData.length; idx++) {
        const entry = sampleOrdersData[idx];
        const variant = entry.prod.variants[0] || { color: 'Black', size: 'M' };
        const unitPrice = entry.prod.discountPrice || entry.prod.price;
        const subtotal = entry.prod.price * entry.qty;
        const discountAmt = entry.prod.discountPrice ? (entry.prod.price - entry.prod.discountPrice) * entry.qty : 0;
        const deliveryFee = entry.deliveryMethod === 'courier' && unitPrice * entry.qty < 200 ? 15 : 0;
        const total = unitPrice * entry.qty + deliveryFee;
        const createdAt = new Date(now.getTime() - entry.daysAgo * dayMs - idx * 3600000);
        const orderNumber = `ORD-2026-${String(100400 + idx)}`;

        await Order.collection.insertOne({
          orderNumber,
          customerId: entry.cust._id,
          branchId: entry.branch._id,
          items: [
            {
              productId: entry.prod._id,
              productName: entry.prod.name,
              image: entry.prod.images?.[0] || '',
              color: variant.color,
              size: variant.size,
              quantity: entry.qty,
              price: unitPrice,
            },
          ],
          subtotal,
          discount: Math.round(discountAmt * 100) / 100,
          deliveryPrice: deliveryFee,
          totalPrice: Math.round(total * 100) / 100,
          customerName: `${entry.cust.firstName} ${entry.cust.lastName}`,
          phone: entry.cust.phone,
          address: entry.cust.address || 'Amir Temur Avenue 45',
          city: 'Tashkent',
          deliveryMethod: entry.deliveryMethod,
          deliveryType: entry.deliveryMethod === 'courier' ? 'delivery' : 'pickup',
          paymentMethod: idx % 2 === 0 ? 'cod' : 'cash',
          paymentStatus: entry.paymentStatus,
          orderStatus: entry.status,
          notes: 'Seeded historical retail order',
          createdAt,
          updatedAt: createdAt,
        });

        // Reserve stock for Pending/Confirmed/Shipped orders & log Delivered stock deductions
        if (['Pending', 'Confirmed', 'Processing', 'Shipped'].includes(entry.status)) {
          await Inventory.findOneAndUpdate(
            { productId: entry.prod._id, branchId: entry.branch._id },
            { $inc: { reservedStock: entry.qty } }
          );
        } else if (entry.status === 'Delivered') {
          await InventoryLog.create({
            productId: entry.prod._id,
            branchId: entry.branch._id,
            color: variant.color,
            size: variant.size,
            previousStock: 10 + entry.qty,
            change: -entry.qty,
            newStock: 10,
            reason: `Order Delivered #${orderNumber}`,
            referenceId: orderNumber,
            createdBy: superAdmin._id,
            createdAt,
          });
        }
      }

      // Seed an inbound restock log entry
      await InventoryLog.create({
        productId: seededProducts[0]._id,
        branchId: branches[0]._id,
        color: seededProducts[0].variants[0]?.color || 'Black',
        size: seededProducts[0].variants[0]?.size || 'M',
        previousStock: 2,
        change: 10,
        newStock: 12,
        reason: 'Seasonal Atelier Restock Shipment #401',
        createdBy: warehouseManager._id,
      });
      console.log(`[SEEDER] Seeded ${sampleOrdersData.length} Orders and InventoryLogs.`);
    }

    console.log('[SEEDER] Database seeding successfully completed! 🎉');
    if (exitOnComplete) {
      process.exit(0);
    }
  } catch (error) {
    console.error('[SEEDER] Error during database seeding:', error);
    if (exitOnComplete) {
      process.exit(1);
    }
    throw error;
  }
};

// Run automatically if executed directly as a script
if (process.argv[1] && process.argv[1].includes('seedData')) {
  seedDatabase(true);
}
