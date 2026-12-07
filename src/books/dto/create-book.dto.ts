import { IsInt, IsNotEmpty, IsString, Matches, MaxLength, Min } from 'class-validator';

export class CreateBookDto {
  @IsString() @IsNotEmpty() @MaxLength(150) title: string;
  @IsString() @IsNotEmpty() @MaxLength(100) author: string;
  @Matches(/^\d{13}$/, { message: 'isbn doit contenir 13 chiffres' }) isbn: string;
  @IsInt() @Min(1) totalCopies: number;
}
