import { z } from "zod";

const passwordSchema = z.string()
	.min(8, "La contraseña debe tener al menos 8 caracteres");

const userNameSchema = z.string()
	.min(3, "El nombre de usuario debe tener al menos 3 caracteres")
	.max(20, "El nombre de usuario debe tener menos de 20 caracteres")
	.regex(/^[a-zA-Z0-9_\s]+$/, "El nombre de usuario solo puede contener letras, números y guiones bajos")
	.refine((value) => !/^\d+$/.test(value), {
		message: "El nombre de usuario no puede contener solo números",
	});

const loginSchema = z.object({
	email: z.email("El correo electrónico no es válido").trim().min(1, "El correo electrónico es obligatorio"),
	password: z.string().min(3, "La contraseña debe tener al menos 3 caracteres")
});

const registerUserSchema = z.object({
	userName: userNameSchema,
	email: z.email("El correo electrónico no es válido").trim().min(1, "El correo electrónico es obligatorio"),
	password: passwordSchema
});

const authSchema = {
	loginSchema,
	registerUserSchema,
};

export default authSchema;