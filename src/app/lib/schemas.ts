import { z } from 'zod';

export const userAuthSchema = z.object({
    username: z.string().min(3, 'El nombre de usuario debe tener al menos 3 caracteres').max(20, 'El nombre de usuario no puede exceder 20 caracteres').regex(/^[a-zA-Z0-9_]+$/, 'El nombre de usuario solo puede contener letras, números y guiones bajos'),
    email: z.string().email('Por favor, ingresa un correo electrónico válido'),
    password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres').max(50, 'La contraseña es demasiado larga'),
});

export const carRegistrationSchema = z.object({
    brand: z.string().min(2, 'La marca debe tener al menos 2 caracteres').max(50, 'La marca es demasiado larga'),
    model: z.string().min(2, 'El modelo debe tener al menos 2 caracteres').max(50, 'El modelo es demasiado largo'),
    color: z.string().min(2, 'El color debe tener al menos 2 caracteres').max(30, 'El color es demasiado largo'),
    notes: z.string().max(500, 'Las notas no pueden exceder 500 caracteres').optional(),
});
