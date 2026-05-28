import { ObjectId } from "mongodb";
import { getCollection } from "../config/mongo.js";
import type { NewUserDTO, UserDBData } from "../models/user.model.js";
import User from "../models/user.model.js";

async function getUserByIdService(userId: string): Promise<User | undefined> {
	try {
		const collection = getCollection<UserDBData>("users");
		const cursor = collection.findOne({ _id: new ObjectId(userId) });
		const dataResponse = await cursor;
		const user: User | undefined = dataResponse ? new User(dataResponse) : undefined;
		return user;
	} catch (e) {
		console.log(e);
		return undefined;
	}
}

async function getUserByEmailService(email: string): Promise<User | undefined> {
	try {
		const collection = getCollection<UserDBData>("users");
		const cursor = collection.findOne({ email });
		const dataResponse = await cursor;
		const user: User | undefined = dataResponse ? new User(dataResponse) : undefined;
		return user;
	} catch (e) {
		console.log(e);
		return undefined;
	}
}

async function createUserService(user: NewUserDTO): Promise<User | undefined> {
	try {
		const collection = getCollection<UserDBData>("users");
		const newUser: UserDBData = { ...user, _id: new ObjectId() };
		const result = await collection.insertOne(newUser);
		return result.acknowledged ? new User(newUser) : undefined;
	} catch (e) {
		console.log(e);
		return undefined;
	}
}

async function updateUserService(user: Partial<User>): Promise<boolean> {
	try {
		const collection = getCollection<UserDBData>("users");
		const result = await collection.updateOne({ _id: new ObjectId(user.id) }, { $set: user });
		return result.acknowledged;
	} catch (e) {
		console.log(e);
		return false;
	}
}

export { getUserByIdService, getUserByEmailService, createUserService, updateUserService };