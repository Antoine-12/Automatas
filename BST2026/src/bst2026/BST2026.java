/*
 * Click nbfs://nbhost/SystemFileSystem/Templates/Licenses/license-default.txt to change this license
 * Click nbfs://nbhost/SystemFileSystem/Templates/Classes/Main.java to edit this template
 */
package bst2026;

/**
 *
 * @author osmar
 */
public class BST2026 {

    /**
     * @param args the command line arguments
     */
    public static void main(String[] args) {
        
        
        Arbol arbol = new Arbol();
        arbol.insertar(15);
        arbol.insertar(9);
        arbol.insertar(6);
        arbol.insertar(20);
        arbol.insertar(17);
        arbol.insertar(14);
        arbol.insertar(64);
        arbol.insertar(72);
        arbol.insertar(26);
        arbol.insertar(13);
        
        arbol.inorder();
        arbol.postorden();
        arbol.preorden();
        
        arbol.dibujarGraphviz();

    }
    
}
