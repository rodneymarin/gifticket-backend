import { ObjectId, type Document } from "mongodb";
import Ticket, { type TicketDBData } from "./ticket.model.js";

interface RifaDBData {
	_id: ObjectId;
	name: string;
	userId: string;
	maxNumber: number;
	startNumber?: 0 | 1;
	disabled: boolean;
	title: string;
	body?: string;
	titleImage?: string;
	tickets?: TicketDBData[];
}

interface RifaSummary {
	id: string;
	name: string;
	maxNumber: number;
	startNumber: 0 | 1;
	disabled: boolean;
	title: string;
	body?: string | undefined;
	titleImage?: string | undefined;
	soldTickets: number;
}

type Partial_RifaDBData = Partial<RifaDBData>;

class Rifa {
	id: string;
	name: string;
	userId: string;
	maxNumber: number;
	startNumber: 0 | 1;
	disabled: boolean;
	title: string;
	body?: string;
	titleImage?: string;
	tickets?: Ticket[];

	constructor(data: RifaDBData) {
		this.id = data._id.toString();
		this.name = data.name;
		this.userId = data.userId;
		this.maxNumber = data.maxNumber;
		this.startNumber = data.startNumber === 0 ? 0 : 1;
		this.disabled = data.disabled;
		this.title = data.title;
		if (data.body) this.body = data.body;
		if (data.titleImage) this.titleImage = data.titleImage;
		if (data.tickets) this.tickets = data.tickets.map((ticket) => new Ticket(ticket));
	}

	getSoldTickets(): number {
		if (!this.tickets) return 0;
		return this.tickets.length;
	}
}

export default Rifa;
export type { RifaDBData, Partial_RifaDBData, RifaSummary };