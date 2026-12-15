package com.deltax.peopleops;
import java.text.Normalizer;
import java.util.*;
/** International Morse, 200 ms per unit by default. */
final class MorseCode {
    private static final String CHARS="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    private static final String[] CODES={".-","-...","-.-.","-..",".","..-.","--.","....","..",".---","-.-",".-..","--","-.","---",".--.","--.-",".-.","...","-","..-","...-",".--","-..-","-.--","--..","-----",".----","..---","...--","....-",".....","-....","--...","---..","----."};
    static String encode(String message){
        if(message==null)throw new IllegalArgumentException();
        String s=Normalizer.normalize(message,Normalizer.Form.NFD).replaceAll("\\p{M}+","").toUpperCase(Locale.ROOT).trim();
        if(s.isEmpty()||s.length()>40)throw new IllegalArgumentException();
        StringJoiner words=new StringJoiner(" / ");
        for(String word:s.split("\\s+")){
            StringJoiner letters=new StringJoiner(" ");
            for(int i=0;i<word.length();i++){int j=CHARS.indexOf(word.charAt(i));if(j<0)throw new IllegalArgumentException();letters.add(CODES[j]);}
            words.add(letters.toString());
        }
        return words.toString();
    }
    /** Alternating on/off durations: dots 1, dashes 3, intra-letter 1, letter 3, word 7. */
    static int[] units(String text){
        String code=encode(text);ArrayList<Integer> values=new ArrayList<>();boolean first=true;
        for(String word:code.split(" / ")){
            if(!first)values.add(7);first=false;boolean firstLetter=true;
            for(String letter:word.split(" ")){
                if(!firstLetter)values.add(3);firstLetter=false;
                for(int i=0;i<letter.length();i++){if(i>0)values.add(1);values.add(letter.charAt(i)=='.'?1:3);}
            }
        }return values.stream().mapToInt(Integer::intValue).toArray();
    }
}
