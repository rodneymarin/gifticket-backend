interface TicketDBData {
	buyerId: string;
	ticketNumber: number;
}

export class Ticket {
	buyerId: string;
	ticketNumber: number;

	constructor(data: TicketDBData) {
		this.buyerId = data.buyerId;
		this.ticketNumber = data.ticketNumber;
	}
}

export default Ticket;
export type { TicketDBData };