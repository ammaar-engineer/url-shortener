import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, JoinColumn } from 'typeorm'

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id!: number

    @Column({ unique: true, type: 'varchar' })
    email!: string

    @Column({type: 'varchar'})
    username!: string

    @Column({type: 'varchar'})
    password!: string

    // Target relasi ke entity Url. Properti 'user' di sini merujuk ke field di Url.ts
    @OneToMany(() => Url, (url) => url.user)
    urls!: Url[]
}


@Entity()
export class Url {
    @PrimaryGeneratedColumn()
    id!: number

    @Column({ unique: true, type: 'varchar' })
    url_code!: string

    @Column({type: 'varchar'})
    original_url!: string

    // 1. Definisikan kolom ID fisiknya untuk mempermudah query direct
    @Column({type: 'varchar'})
    user_id!: number

    // 2. Definisikan relasi objeknya ke kelas User
    @ManyToOne(() => User, (user) => user.urls, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' }) // Memaksa agar FK-nya menggunakan kolom 'user_id' yang di atas
    user!: User
}