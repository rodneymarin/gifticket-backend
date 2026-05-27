import type { ObjectId } from "mongodb";

interface UserDBData {
	_id: ObjectId;
	email: string;
	password: string;
	name: string;
	refreshToken?: string;
}

interface NewUserDTO extends Omit<UserDBData, "_id"> { }

class User {
	id: string;
	email: string;
	password: string;
	name: string;
	refreshToken?: string;

	constructor(data: UserDBData) {
		this.id = data._id.toString();
		this.email = data.email;
		this.password = data.password;
		this.name = data.name;
		if (data.refreshToken) this.refreshToken = data.refreshToken;
	}
}

export default User;
export type { UserDBData, NewUserDTO };