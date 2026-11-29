import { IsEmail, IsNotEmpty } from "class-validator";

export class CustomerVerificationDto {
    @IsNotEmpty()
    @IsEmail()
    email:string;
}