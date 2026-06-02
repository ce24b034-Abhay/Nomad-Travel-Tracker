# Nomad Travel Tracker

## Overview
Nomad Travel Tracker is a full-stack web application designed to help groups and families visually document their international travels. The platform features an interactive world map where multiple users can log the countries they have visited. By supporting dynamic multi-user profiles, the application allows different individuals to maintain their own travel logs within a unified dashboard, utilizing custom color-coding to uniquely map out each person's journey.

## Core Features

* **Dynamic User Management:** Create distinct profiles for different travelers. The UI features a seamless tabbed interface for switching between accounts, allowing users to assign personalized thematic colors to their profiles.
* **Interactive Data Visualization:** Integrates a scalable vector graphic (SVG) map that updates in real-time. When a user logs a country, the map visually highlights that region using the user's specific profile color.
* **Streamlined Destination Logging:** A search-and-add interface lets users quickly record new destinations. The dashboard also features a live statistical counter to track travel progress.
* **Strict Data Validation:** Implements robust front-end and back-end error handling to prevent duplicate location entries, block empty submissions, and provide clear, actionable feedback to the user.

## Technical Stack

* **Client-Side:** HTML5, CSS3, Vanilla JavaScript, EJS (Embedded JavaScript templating)
* **Server-Side:** Node.js, Express.js (RESTful API architecture)
* **Database:** PostgreSQL 
* **Visual Integration:** Dynamic SVG DOM manipulation

## Database Architecture
The application is built on a relational database model utilizing foreign key constraints to ensure data integrity. The schema consists of:
1. **Profiles Table:** Manages user identities and their associated hex color codes.
2. **Locations Reference Table:** A static dataset containing global countries and their standardized country codes.
3. **Travel History Table:** A relational join table linking user profiles to their visited locations to accurately query individual map data.

## Usage Instructions
* **Create a Profile:** Navigate to the "Add Member" tab, input a name, select a unique identifier color, and submit.
* **Log a Trip:** Select an active profile from the navigation tabs, search for a country in the input field, and submit to watch the SVG map update dynamically.
* **View Histories:** Click between different profile tabs to filter the map and view only that specific user's travel footprint.