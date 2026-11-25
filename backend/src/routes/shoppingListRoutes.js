import { Router } from 'express';
import { generateShoppingList } from '../controllers/shoppingListController.js';

const router = Router();

router.post('/generate', generateShoppingList);

export default router;
