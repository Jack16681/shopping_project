package com.java_backend.domain_service.util;

import java.util.BitSet;

import org.springframework.stereotype.Component;

import lombok.NoArgsConstructor;

@NoArgsConstructor
@Component
public class BloomFilter {
    
    private final int size = 10000 ; // Size of the bit array
    private final int hashCount = 4; // Number of hash functions
    private final BitSet bitSet = new BitSet(size); // Bit array to store the filter

    public void add(String value) {
        for (int i = 0; i < hashCount; i++) {
            bitSet.set(getIndex(value, i));
        }
    }

    public boolean mightContain(String value) {
        for (int i = 0; i < hashCount; i++) {
            if (!bitSet.get(getIndex(value, i))) {
                return false;
            }
        }
        return true;
    }

    private int getIndex(String value, int seed) {
        int hash = value.hashCode();
        hash = hash ^ (hash >>> 16);
        hash = hash * (seed + 1) + seed * 31;

        return Math.floorMod(hash, size);
    }

}
