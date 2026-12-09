import { describe, expect, it } from 'vitest';
import { initialExhibition, nextRoom, validReflection } from './model';
describe('Exhibition navigation',()=>{
 it('has all nine museum rooms and ten film universes',()=>{expect(initialExhibition.rooms).toHaveLength(9);expect(initialExhibition.films).toHaveLength(10);expect(new Set(initialExhibition.films.map(f=>f.id)).size).toBe(10);});
 it('cannot navigate before the threshold or after the exit',()=>{expect(nextRoom(0,9,-1)).toBe(0);expect(nextRoom(8,9,1)).toBe(8);expect(nextRoom(3,9,1)).toBe(4);});
 it('requires a reflection between ten and 1200 characters',()=>{expect(validReflection('a'.repeat(9))).toBe(false);expect(validReflection('a'.repeat(10))).toBe(true);expect(validReflection('a'.repeat(1200))).toBe(true);expect(validReflection('a'.repeat(1201))).toBe(false);});
});
