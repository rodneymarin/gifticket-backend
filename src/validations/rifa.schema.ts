import { z } from "zod";

const rifaSchema = z.object({
	name: z.string().min(3, "Nombre de rifa debe tener al menos 3 carácteres"),
	maxNumber: z.number().min(10, "Rifa debe tener al menos 10 números").max(100, "Rifa debe tener máximo 100 números"),
	startNumber: z.union([z.literal(0), z.literal(1)]),
	disabled: z.boolean().default(false),
	title: z.string().min(3, "Título debe tener al menos 3 carácteres").max(150, "Título máximo 150 carácteres"),
	body: z.string().optional(),
	titleImage: z.string().optional(),
	tickets: z.array(z.object({
		buyerId: z.string(),
		ticketNumber: z.number().min(0, "Número debe ser mayor o igual a 0").max(100, "Número debe ser máximo 100")
	})).optional()
}).strict();

const updateRifaSchema = rifaSchema.partial();

export default rifaSchema;
export { updateRifaSchema };
