import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z.object({
    nome: z.string().min(3, 'Nome deve ter no mínimo 3 caracteres').optional(),
    email: z.string().email('E-mail inválido').optional(),
    telefone: z.string().min(10, 'Telefone inválido').optional()
  })
});

export const changePasswordSchema = z.object({
  body: z.object({
    senhaAtual: z.string().min(1, 'A senha atual é obrigatória.'),
    novaSenha: z.string().min(8, 'A nova senha deve conter pelo menos 8 caracteres.')
  })
});

export const deleteAccountSchema = z.object({
  body: z.object({
    senha: z.string().min(1, 'Informe sua senha para confirmar a exclusão.')
  })
});
