import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('customers')
export class Customer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column({unique:true})
  phoneNumber: string;

  @Column({ default: false })
  isVerified: boolean;

  @Column()
  password: string;
}
