import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:linksbridge/data/marketplace_api.dart';
import 'package:linksbridge/features/home/presentation/company_setup_screen.dart';
import 'package:linksbridge/state/session.dart';

class _SetupApi extends MarketplaceApi {
  @override
  Future<Map<String, dynamic>> companySetupForm(
    String registrySubmissionId,
  ) async {
    return {
      'id': 'form-id',
      'title': 'LLP Company Setup',
      'description': 'Complete the LLP details.',
      'fields': [
        {
          'key': 'listing_title',
          'label': 'LLP Company Name',
          'type': 'text',
          'required': true,
          'section': 'Company Details',
        },
        {
          'key': 'certificate_of_incorporation',
          'label': 'Certificate of Incorporation',
          'type': 'file',
          'required': false,
          'section': 'Documents Upload',
        },
      ],
    };
  }

  @override
  Future<List<Map<String, dynamic>>> industries() async => [];

  @override
  Future<List<Map<String, dynamic>>> categories() async => [];
}

void main() {
  testWidgets('renders LLP section headings and document upload control', (
    tester,
  ) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);

    await tester.pumpWidget(
      ProviderScope(
        overrides: [apiProvider.overrideWithValue(_SetupApi())],
        child: const MaterialApp(
          home: CompanySetupScreen(registrySubmissionId: 'registry-id'),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('LLP Company Setup'), findsOneWidget);
    expect(find.text('Company Details'), findsOneWidget);
    expect(find.text('LLP Company Name'), findsOneWidget);

    await tester.drag(find.byType(ListView), const Offset(0, -500));
    await tester.pumpAndSettle();

    expect(find.text('Documents Upload'), findsOneWidget);
    expect(find.text('Certificate of Incorporation'), findsOneWidget);
    expect(find.text('Choose document'), findsOneWidget);
  });
}
