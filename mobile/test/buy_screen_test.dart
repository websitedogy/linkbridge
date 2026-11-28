import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:linksbridge/features/home/application/listings_controller.dart';
import 'package:linksbridge/features/home/data/buyer_mock.dart';
import 'package:linksbridge/features/home/presentation/buy_screen.dart';

void main() {
  testWidgets('shows only live company image, name, and location', (
    tester,
  ) async {
    const listing = BuyerListing(
      id: 'listing-id',
      slug: 'live-company',
      title: 'Live Company',
      location: 'Hyderabad, Telangana',
      tags: [],
      askingPrice: '₹4.5 Cr',
      revenue: '₹10 Cr',
      employees: '50',
      imageUrl: '',
      companyType: 'company_sale',
    );

    await tester.pumpWidget(
      ProviderScope(
        overrides: [
          liveListingsProvider.overrideWith((ref) async => [listing]),
        ],
        child: const MaterialApp(home: BuyScreen()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('Live Company'), findsOneWidget);
    expect(find.text('Hyderabad, Telangana'), findsOneWidget);
    expect(find.byIcon(Icons.apartment_outlined), findsOneWidget);
    expect(find.text('All businesses'), findsNothing);
    expect(find.text('Saved'), findsNothing);
    expect(find.text('All industries'), findsNothing);
    expect(find.text('Asking Price'), findsNothing);
  });
}
