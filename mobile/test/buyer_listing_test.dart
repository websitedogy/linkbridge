import 'package:flutter_test/flutter_test.dart';
import 'package:linksbridge/features/home/data/buyer_mock.dart';

void main() {
  test('maps live listing details and prefers primary image', () {
    final listing = BuyerListing.fromApi({
      'id': 'listing-id',
      'slug': 'live-company',
      'title': 'Live company listing',
      'description': 'Full company details.',
      'asking_price': 4500000000,
      'currency': 'INR',
      'revenue_min': 10000000000,
      'revenue_max': 15000000000,
      'employee_min': 50,
      'employee_max': 100,
      'company': {
        'public_name': 'Live company',
        'city': 'Hyderabad',
        'state': 'Telangana',
        'country': 'India',
        'industry': 'Manufacturing',
        'category': 'Industrial Components',
      },
      'media': [
        {'url': 'https://example.test/secondary.jpg', 'is_primary': false},
        {'url': 'https://example.test/cover.jpg', 'is_primary': true},
      ],
    });

    expect(listing.id, 'listing-id');
    expect(listing.slug, 'live-company');
    expect(listing.title, 'Live company');
    expect(listing.location, 'Hyderabad, Telangana, India');
    expect(listing.imageUrl, 'https://example.test/cover.jpg');
    expect(listing.askingPrice, '₹4.5 Cr');
    expect(listing.revenue, '₹10 Cr - ₹15 Cr');
    expect(listing.employees, '50 - 100');
    expect(listing.description, 'Full company details.');
  });

  test('uses an empty image when listing has no media', () {
    final listing = BuyerListing.fromApi({
      'id': 'listing-id',
      'title': 'Listing without photos',
      'media': [],
    });

    expect(listing.imageUrl, isEmpty);
    expect(listing.location, 'Location not specified');
  });
}
