import { z } from 'zod';
import { MSG005, MSG023 } from '../utils/constants';

export const updateProfileSchema = z.object({
  body: z.object({
    nome: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres').optional(),
    email: z.string().email(MSG023).optional(),
    telefone: z.string().min(10, 'Telefone inválido').optional()
  })
});

export const changePasswordSchema = z.object({
  body: z.object({
    senhaAtual: z.string().min(1, 'A senha atual é obrigatória.'),
    novaSenha: z.string().min(8, MSG005)
  })
});

export const deleteAccountSchema = z.object({
  body: z.object({
    senha: z.string().min(1, 'Informe sua senha para confirmar a exclusão.')
  })
});
