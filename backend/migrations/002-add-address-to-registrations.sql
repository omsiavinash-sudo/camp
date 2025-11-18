-- Migration: add address column to registrations table
-- Run this once to add the address field

ALTER TABLE registrations
  ADD COLUMN address VARCHAR(255) NULL
  AFTER aadhar;
