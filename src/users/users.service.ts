import { Injectable, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt'; // Importe o bcrypt

@Injectable()
export class UsersService {
  constructor(
    // Injeta o "repositório" do TypeORM para a entidade User
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  /**
   * Cria um novo usuário (funcionário ou cliente)
   */
  async create(createUserDto: CreateUserDto): Promise<User> {
    const { name, email, password, role } = createUserDto;

    // 1. Verificar se o usuário já existe
    const existingUser = await this.usersRepository.findOneBy({ email });
    if (existingUser) {
      throw new ConflictException('Um usuário com este email já existe');
    }

    // 2. Criptografar a senha
    const saltRounds = 10; // "Força" da criptografia
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 3. Criar a nova entidade de usuário
    const newUser = this.usersRepository.create({
      name,
      email,
      password: hashedPassword, // Salva a senha criptografada
      role,
    });

    // 4. Salvar no banco
    await this.usersRepository.save(newUser);

    // 5. Remover a senha do objeto de retorno (segurança)
    delete newUser.password;
    return newUser;
  }

  /**
   * (Usaremos este no Módulo de Auth)
   * Encontra um usuário pelo email, selecionando a senha
   */
  async findOneByEmail(email: string): Promise<User | undefined> {
    // Note o .addSelect('user.password')
    // Precisamos pedir a senha explicitamente, pois ela está com { select: false } na entidade
    return this.usersRepository
      .createQueryBuilder('user')
      .where('user.email = :email', { email })
      .addSelect('user.password')
      .getOne();
  }
  async findAll(): Promise<User[]> {
    // O .find() simples busca todos os usuários.
    // Graças ao { select: false } na entidade 'User',
    // as senhas NUNCA serão retornadas aqui. É seguro!
    return this.usersRepository.find();
}}