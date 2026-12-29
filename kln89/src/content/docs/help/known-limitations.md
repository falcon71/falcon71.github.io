---
title: Known limitations
description: What the KLN 89 simulation does not do that you might expect, such as searching an airport by name or naming the controlling facility of an airspace.
---

These are the things you might expect of the unit that it does not do.

## No search of an airport by name or city

You find an airport only by its identifier. The unit cannot search by the name of the airport or of its city. Nor can it search a VOR or an NDB by the name of the station. [Entering an identifier](/kln89/operation/waypoints/#entering-an-identifier) explains the entry.

## No fuel or radar data on APT 3

The simulator has no such data for airports, so the line for fuel on APT 3 stays blank for every airport, and no airport is marked as having radar. A blank line does not mean that the airport has no fuel.

## No controlling facility for airspaces

The simulator names no controlling facility for an airspace, so [SUA 2](/kln89/operation/nearest/#sua-1-and-sua-2-nearest-special-use-airspaces) shows none, and the messages [`Airspace Alert`](/kln89/operation/alerts/#airspace-alert) and [`Inside SUA`](/kln89/operation/alerts/#inside-sua) give neither the facility nor a frequency to contact.
