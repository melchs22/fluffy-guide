# Ride Hailing App Integration Guide

This document provides instructions on how to integrate the existing Flask-based ride hailing app with the new Product Metrics Platform.

## Overview

The integration process involves:

1. Setting up the database
2. Importing data from the Flask app
3. Running the integrated application

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- The original Flask app's database file (`database.db`)
- Excel files used by the Flask app (`Boda Data.xlsx`, `Trip Data.xlsx`, `User Data.xlsx`)
- Districts CSV file (`districts.csv`) if available

## Integration Steps

### 1. Setup the Product Metrics Platform

First, install and set up the Product Metrics Platform:

\`\`\`bash
# Clone the repository (if not already done)
git clone <repository-url>
cd metrics-tracking-platform

# Install dependencies
npm install
\`\`\`

### 2. Prepare the Ride Hailing Data

Place the following files in the root directory of the project:

- `database.db` - The SQLite database from the Flask app
- `Boda Data.xlsx` - Driver data
- `Trip Data.xlsx` - Trip data
- `User Data.xlsx` - Passenger data
- `districts.csv` - District data (if available)

### 3. Import Ride Hailing Data

Run the import script to migrate data from the Flask app to the Product Metrics Platform:

\`\`\`bash
node scripts/import-ride-hailing-data.js
\`\`\`

This script will:
- Create ride hailing specific tables in the metrics platform database
- Import drivers, workstations, trips, and passengers data
- Merge user accounts from both systems
- Create a "Ride Hailing App" product entry
- Import historical metrics data

### 4. Start the Application

Start the development server:

\`\`\`bash
npm run dev
\`\`\`

Access the application at [http://localhost:3000](http://localhost:3000)

## Authentication

The integration preserves user accounts from both systems:

- Users from the Flask app will have their permissions merged with the metrics platform
- The default admin account (`admin/admin123`) has access to all features
- The default user account (`user/user123`) has limited access

## Data Structure

The integration creates the following tables in the metrics platform database:

- `ride_drivers` - Driver information
- `ride_workstations` - Workstation information
- `ride_trips` - Trip data
- `ride_passengers` - Passenger information

## Features

The integrated application provides:

1. **Rider Management**
   - Search and assign riders to districts and workstations
   - View assigned riders

2. **Trip Analytics**
   - View trip data with filtering by district and date
   - Analyze trip trends

3. **Driver Metrics**
   - Analyze driver performance and earnings
   - View driver trends

4. **Passenger Metrics**
   - Analyze passenger behavior and spending
   - View passenger statistics

5. **Summary Reports**
   - Comprehensive overview of ride hailing operations
   - District breakdown of performance metrics

## Troubleshooting

If you encounter issues during integration:

1. **Database Import Errors**
   - Check that the `database.db` file is valid and accessible
   - Ensure Excel files are in the correct format

2. **Missing Data**
   - Verify that all required files are in the root directory
   - Check the console output for any import errors

3. **Authentication Issues**
   - If users from the Flask app cannot log in, check the password hashing compatibility
   - You may need to reset passwords for migrated users

## Support

For issues and questions:
1. Check the troubleshooting section
2. Review browser console for errors
3. Check server logs for API issues
4. Ensure all dependencies are installed correctly
