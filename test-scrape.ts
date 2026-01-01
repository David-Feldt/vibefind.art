#!/usr/bin/env tsx
/**
 * Test script for scrape-artchive.ts
 * Usage: tsx test-scrape.ts "Artist" "Title" [year]
 */

import handler from './api/scrape-artchive.ts';

// Mock Vercel request/response
const mockRequest = {
  method: 'GET',
  query: {
    artist: process.argv[2],
    title: process.argv[3],
    year: process.argv[4],
  },
} as any;

const mockResponse = {
  statusCode: 200,
  headers: {} as Record<string, string>,
  setHeader: function(key: string, value: string) {
    this.headers[key] = value;
  },
  status: function(code: number) {
    this.statusCode = code;
    return this;
  },
  json: function(data: any) {
    console.log(JSON.stringify(data, null, 2));
    return this;
  },
  end: function() {
    return this;
  },
} as any;

async function main() {
  if (!process.argv[2] || !process.argv[3]) {
    console.error('Usage: tsx test-scrape.ts "Artist" "Title" [year]');
    console.error('Example: tsx test-scrape.ts "Georges Braque" "Violin and Candlestick" 1910');
    process.exit(1);
  }

  console.error(`Testing Artchive scraper...`);
  console.error(`Artist: ${process.argv[2]}`);
  console.error(`Title: ${process.argv[3]}`);
  if (process.argv[4]) {
    console.error(`Year: ${process.argv[4]}`);
  }
  console.error('');

  try {
    await handler(mockRequest, mockResponse);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

main();

