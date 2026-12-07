import { Router } from 'express';
import { UsuarioController } from '../controllers/usuario.controller';
import { validate } from '../middlewares/validate';
import { updateProfileSchema, changePasswordSchema, deleteAccountSchema } from '../schemas/usuario.schema';
import { authenticate } from '../middlewares/auth';

const router = Router();
const usuarioController = new UsuarioController();

router.use(authenticate);

router.put('/me', validate(updateProfileSchema), usuarioController.updateProfile);
router.patch('/me/password', validate(changePasswordSchema), usuarioController.changePassword);
router.delete('/me', validate(deleteAccountSchema), usuarioController.deleteAccount);

export default router;
