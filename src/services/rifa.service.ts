import { ObjectId } from "mongodb";
import { getCollection } from "../config/mongo.js";
import Rifa, { type Partial_RifaDBData, type RifaSummary, type RifaDBData } from "../models/rifa.model.js";

export default class RifaService {
	static async fetchRifasSummaryByUser(userId: string): Promise<RifaSummary[]> {
		try {
			const collection = getCollection<RifaDBData>("rifas");
			const cursor = collection.find({ userId });
			const dataResponse = await cursor.toArray();
			const rifas: Rifa[] = dataResponse.map((data) => new Rifa(data));
			const responseRifas: RifaSummary[] = rifas.map((data) => {
				return {
					id: data.id,
					name: data.name,
					userId: data.userId,
					maxNumber: data.maxNumber,
					disabled: data.disabled,
					title: data.title,
					body: data.body,
					titleImage: data.titleImage,
					soldTickets: data.getSoldTickets(),
				};
			});
			return responseRifas;
		} catch (error) {
			console.log(error);
			return [];
		}
	}

	static async fetchRifa(userId: string, rifaId: string): Promise<Rifa | undefined> {
		try {
			const collection = getCollection<RifaDBData>("rifas");
			const cursor = collection.findOne({ userId, _id: new ObjectId(rifaId) });
			const dataResponse = await cursor;
			const responseRifa: Rifa | undefined = dataResponse ? new Rifa(dataResponse) : undefined;
			//const rifas: Rifa | undefined = dataResponse ? new Rifa(dataResponse) : undefined; 
			// const responseRifas: RifaSummary[] = rifas.map((data) => {
			// 	return {
			// 		id: data.id,
			// 		name: data.name,
			// 		userID: data.userID,
			// 		maxNumber: data.maxNumber,
			// 		disabled: data.disabled,
			// 		title: data.title,
			// 		body: data.body,
			// 		titleImage: data.titleImage,
			// 		soldTickets: data.getSoldTickets(),
			// 	};
			// });
			return responseRifa;
		} catch (error) {
			console.log(error);
			return undefined;
		}
	}

	static async createRifa(rifa: RifaDBData): Promise<Rifa | undefined> {
		try {
			const collection = getCollection<RifaDBData>("rifas");
			const newRifa: RifaDBData = { ...rifa, _id: new ObjectId() };
			const result = await collection.insertOne(newRifa);
			return result.acknowledged ? new Rifa(newRifa) : undefined;
		} catch (error) {
			console.log(error);
			return undefined;
		}
	}

	static async updateRifa(rifaData: Partial_RifaDBData, rifaId: string): Promise<boolean> {
		try {
			const collection = getCollection<Partial_RifaDBData>("rifas");
			const result = await collection.updateOne({ _id: new ObjectId(rifaId) }, { $set: rifaData });
			return result.acknowledged;
		} catch (error) {
			console.log(error);
			return false;
		}
	}

	static async removeRifa(userId: string, rifaId: string): Promise<boolean> {
		try {
			const collection = getCollection<Partial_RifaDBData>("rifas");
			const result = await collection.deleteOne({ _id: new ObjectId(rifaId), userId });
			return result.acknowledged;
		} catch (error) {
			console.log(error);
			return false;
		}
	}
}
