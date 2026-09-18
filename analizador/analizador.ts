import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTableModule } from '@angular/material/table';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-analizador',
  imports: [CommonModule, FormsModule, MatBadgeModule, MatTableModule, MatInputModule, MatFormFieldModule],
  templateUrl: './analizador.html',
  styleUrl: './analizador.css',
})
export class Analizador {

  codigo: string = "";

  dataSource: any = [];

  displayedColumns = ['token', 'lexema', 'fila', 'columna']

  readonly SIMBOLOS: Record<number, string> = {
    40: 'parentesisAbre',   // (
    41: 'parentesisCierra', // )
    44: 'coma',             // ,
    59: 'puntoYComa',       // ;
  };

  readonly OPERADORES: Record<number, string> = {
    61: 'asignacion', // =
  };

  tokenizar() {

     let lexemaActual = '';
    let filaInicio = 1;
    let columnaInicio = 1;

    let fila = 1;
    let columna = 0;
    let estado = 'A';
    this.codigo = this.codigo + "\n";
    let simbolos = [...this.codigo];
    this.dataSource = [];


    for (let s of simbolos) {
      let codigo = s.charCodeAt(0);
      columna++;

      switch (estado) {

        case 'A': // estado inicial, fuera de cualquier comentario
          if (codigo === 10) { // salto de línea
            fila++;
            columna = 0;
          } else if (codigo === 32 || codigo === 9 || codigo === 13) {
            // espacio / tab / retorno de carro -> se ignora
          } else if (codigo === 47) { // '/'
            estado = 'SLASH';
          } else if (this.SIMBOLOS[codigo]) {
            this.dataSource.push(this.crearToken(this.SIMBOLOS[codigo], s, fila, columna));
          } else if (this.OPERADORES[codigo]) {
            this.dataSource.push(this.crearToken(this.OPERADORES[codigo], s, fila, columna));
          } else if (this.esLetra(codigo)) {
            lexemaActual = s;
            filaInicio = fila;
            columnaInicio = columna;
            estado = 'IDENTIFICADOR';
          } else {
            // aquí después verán los errores léxicos
          }
          break;

        case 'SLASH': // ya vimos un '/', falta confirmar qué tipo de comentario es
          switch (codigo) {
            case 47: // otro '/' -> comentario de una línea
              estado = 'COMENTARIO_LINEA';
              break;
            case 42: // '*' -> comentario de varias líneas
              estado = 'COMENTARIO_BLOQUE';
              break;
            default:
              // el '/' no era comentario; lo dejamos pendiente por ahora
              estado = 'A';
              break;
          }
          break;

        case 'COMENTARIO_LINEA': // dentro de // ...
          switch (codigo) {
            case 10: // el salto de línea termina el comentario
              console.log('Comentario de línea cerrado correctamente');
              fila++;
              columna = 0;
              estado = 'A';
              break;
            default:
              // cualquier otro carácter se ignora, seguimos dentro del comentario
              break;
          }
          break;

        case 'COMENTARIO_BLOQUE': // dentro de /* ...
          switch (codigo) {
            case 42: // '*' -> tal vez venga el '/' de cierre
              estado = 'COMENTARIO_BLOQUE_CIERRE';
              break;
            case 10:
              fila++;
              columna = 0;
              break;
            default:
              break;
          }
          break;

        case 'COMENTARIO_BLOQUE_CIERRE': // dentro del bloque, ya vimos un '*'
          switch (codigo) {
            case 47: // '/' -> se cierra el comentario
              estado = 'A';
              break;
            case 42:
              // otro '*' seguido; seguimos esperando el '/'
              break;
            case 10:
              fila++;
              columna = 0;
              estado = 'COMENTARIO_BLOQUE';
              break;
            default:
              // era un '*' suelto dentro del bloque, seguimos dentro
              estado = 'COMENTARIO_BLOQUE';
              break;
          }
          break;

          case 'IDENTIFICADOR':
        if (this.esLetraODigito(codigo)) {
          // seguimos dentro del identificador: lo acumulamos
          lexemaActual += s;
        } else {
          // el identificador terminó: lo guardamos primero
          this.dataSource.push(this.crearToken('identificador', lexemaActual, filaInicio, columnaInicio));

          // y este carácter hay que procesarlo como si estuviéramos en 'A'
          if (codigo === 10) {
            fila++;
            columna = 0;
            estado = 'A';
          } else if (codigo === 32 || codigo === 9 || codigo === 13) {
            estado = 'A';
          } else if (codigo === 47) {
            estado = 'SLASH';
          } else if (this.SIMBOLOS[codigo]) {
            this.dataSource.push(this.crearToken(this.SIMBOLOS[codigo], s, fila, columna));
            estado = 'A';
          } else if (this.OPERADORES[codigo]) {
            this.dataSource.push(this.crearToken(this.OPERADORES[codigo], s, fila, columna));
            estado = 'A';
          } else {
            estado = 'A';
          }
        }
        break;
      }
    }

  }

  crearToken(token: string, lexema: string, fila: number, columna: number) {

    let objeto: any = {};
    objeto.token = token;
    objeto.lexema = lexema;
    objeto.fila = fila;
    objeto.columna = columna;

    return objeto;


  }

  private esLetra(codigo: number): boolean {
    return (codigo >= 65 && codigo <= 90)   // A-Z
        || (codigo >= 97 && codigo <= 122)  // a-z
        || codigo === 209 || codigo === 241; // Ñ, ñ
  }

  private esDigito(codigo: number): boolean {
    return codigo >= 48 && codigo <= 57; // 0-9
  }

  private esLetraODigito(codigo: number): boolean {
    return this.esLetra(codigo) || this.esDigito(codigo) || codigo === 95; // 95 = '_'
  }

}
