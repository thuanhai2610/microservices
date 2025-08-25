import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";


@Entity('otp_users')
export class OtpUser {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    email: string;

    @Column()
    code: string

    @Column({type: 'timestamp'})
    expiresAt: Date;
}