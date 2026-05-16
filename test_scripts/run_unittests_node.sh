#!/bin/bash

# Check that Node.js is installed
if ! command -v node >/dev/null 2>&1; then
  echo "Error: Node.js is not installed."
  exit 69
fi

# Check that npm is installed
if ! command -v npm >/dev/null 2>&1; then
  echo "Error: npm is not installed."
  exit 69
fi

echo "Node version: $(node --version)"
echo "npm version: $(npm --version)"

# Check if subfolder name is provided
if [ -z "$1" ]; then
  echo "Error: No subfolder name provided."
  echo "Usage: $0 <subfolder_name>"
  exit 1
fi

# Define the path to the working folder
WORKING_FOLDER=.tmp/node_$1

# Check if the working folder exists
if [ -d "$WORKING_FOLDER" ]; then
  # delete everything in the subfolder
  rm -rf "$WORKING_FOLDER"/*
else
  echo "Subfolder '$WORKING_FOLDER' does not exist. Creating it now..."
  mkdir -p "$WORKING_FOLDER"
fi

# copy all folders and files from the build folder to the subfolder
cp -R "$1"/* "$WORKING_FOLDER"
printf "Copied from %s to %s...\n" "$1" "$WORKING_FOLDER"

# Move to the subfolder
cd "$WORKING_FOLDER" 2>/dev/null
printf "Moved to %s...\n" "$WORKING_FOLDER"
if [ $? -ne 0 ]; then
  echo "Error: Could not enter working folder '$WORKING_FOLDER'."
  exit 2
fi

# Install dependencies into local node_modules
echo "Installing dependencies into $(pwd)/node_modules..."
npm ci || npm install
if [ $? -ne 0 ]; then
  echo "Error: Failed to install dependencies."
  exit $?
fi

# Execute all Node.js unittests in the subfolder
echo "Running Node.js unittests in $(pwd)..."
npm test
