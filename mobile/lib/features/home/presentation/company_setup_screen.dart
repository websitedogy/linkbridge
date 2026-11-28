import 'package:file_picker/file_picker.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:image_picker/image_picker.dart';

import '../../../core/network/api_exception.dart';
import '../../../core/router/app_routes.dart';
import '../../../core/theme/app_colors.dart';
import '../../../core/theme/app_spacing.dart';
import '../../../core/theme/app_typography.dart';
import '../../registry/application/registry_submissions_controller.dart';
import '../../../shared/widgets/primary_button.dart';
import '../../../state/session.dart';

class CompanySetupScreen extends ConsumerStatefulWidget {
  const CompanySetupScreen({super.key, required this.registrySubmissionId});

  final String registrySubmissionId;

  @override
  ConsumerState<CompanySetupScreen> createState() => _CompanySetupScreenState();
}

class _CompanySetupScreenState extends ConsumerState<CompanySetupScreen> {
  final _formKey = GlobalKey<FormState>();
  final _picker = ImagePicker();
  final Map<String, dynamic> _answers = {};
  final Map<String, List<XFile>> _images = {};
  final Map<String, List<PlatformFile>> _documents = {};
  late final Future<Map<String, dynamic>> _formFuture;
  var _busy = false;
  String? _error;

  @override
  void initState() {
    super.initState();
    _formFuture = _loadForm();
  }

  Future<Map<String, dynamic>> _loadForm() async {
    final api = ref.read(apiProvider);
    final form = await api.companySetupForm(widget.registrySubmissionId);
    final industries = await api.industries();
    final categories = await api.categories();

    return {'form': form, 'industries': industries, 'categories': categories};
  }

  Future<void> _pickImages(String key, {required bool multiple}) async {
    try {
      final List<XFile> selected;
      if (multiple) {
        selected = await _picker.pickMultiImage(
          imageQuality: 85,
          requestFullMetadata: false,
        );
      } else {
        final image = await _picker.pickImage(
          source: ImageSource.gallery,
          imageQuality: 85,
          requestFullMetadata: false,
        );
        selected = image == null ? [] : [image];
      }
      if (!mounted) return;
      setState(() {
        _images[key] = selected.take(multiple ? 10 : 1).toList();
      });
    } on PlatformException catch (error) {
      if (!mounted) return;
      setState(() => _error = error.message ?? 'Could not select images.');
    }
  }

  Future<void> _pickDocuments(String key, {required bool multiple}) async {
    try {
      const extensions = [
        'pdf',
        'jpg',
        'jpeg',
        'png',
        'webp',
        'doc',
        'docx',
        'xls',
        'xlsx',
        'csv',
        'txt',
      ];
      final List<PlatformFile> selected;
      if (multiple) {
        selected = await FilePicker.pickFiles(
          type: FileType.custom,
          allowedExtensions: extensions,
        );
      } else {
        final file = await FilePicker.pickFile(
          type: FileType.custom,
          allowedExtensions: extensions,
        );
        selected = file == null ? [] : [file];
      }
      if (!mounted) return;
      setState(() {
        _documents[key] = selected.take(multiple ? 10 : 1).toList();
      });
    } on PlatformException catch (error) {
      if (!mounted) return;
      setState(() => _error = error.message ?? 'Could not select documents.');
    }
  }

  Future<void> _submit(Map<String, dynamic> data) async {
    if (_busy) return;
    FocusManager.instance.primaryFocus?.unfocus();
    final valid = _formKey.currentState?.validate() ?? false;
    final form = Map<String, dynamic>.from(data['form'] as Map);
    final fields = _fields(form);
    final missingImage = fields.any((field) {
      final type = field['type']?.toString();
      return field['required'] == true &&
          (type == 'image' || type == 'images') &&
          (_images[field['key']?.toString()]?.isNotEmpty != true);
    });
    final missingDocument = fields.any((field) {
      final type = field['type']?.toString();
      return field['required'] == true &&
          (type == 'file' || type == 'files') &&
          (_documents[field['key']?.toString()]?.isNotEmpty != true);
    });
    final missingCheckbox = fields.any((field) {
      return field['required'] == true &&
          field['type'] == 'checkboxes' &&
          ((_answers[field['key']?.toString()] as List?)?.isNotEmpty != true);
    });

    if (!valid || missingImage || missingDocument || missingCheckbox) {
      setState(() {
        _error = missingImage
            ? 'Please upload the required image fields.'
            : missingDocument
            ? 'Please upload the required document fields.'
            : missingCheckbox
            ? 'Please choose at least one option in each required checkbox field.'
            : 'Please complete all required fields.';
      });
      return;
    }

    final imagePaths = {
      for (final entry in _images.entries)
        if (entry.value.isNotEmpty)
          entry.key: entry.value.map((file) => file.path).toList(),
    };
    final documentPaths = {
      for (final entry in _documents.entries)
        if (entry.value.isNotEmpty)
          entry.key: entry.value
              .map((file) => file.path)
              .whereType<String>()
              .toList(),
    };
    final missingDocumentPaths = _documents.values
        .expand((files) => files)
        .any((file) => file.path == null);
    if (missingDocumentPaths) {
      setState(() {
        _error = 'Please choose a document that is available on this device.';
      });
      return;
    }
    final multipleImageKeys = fields
        .where((field) => field['type'] == 'images')
        .map((field) => field['key'].toString())
        .toSet();

    setState(() {
      _error = null;
      _busy = true;
    });
    try {
      await ref
          .read(apiProvider)
          .submitCompanySetup(
            registrySubmissionId: widget.registrySubmissionId,
            formId: form['id'].toString(),
            answers: _answers,
            imagePaths: imagePaths,
            documentPaths: documentPaths,
            multipleImageKeys: multipleImageKeys,
            multipleDocumentKeys: fields
                .where((field) => field['type'] == 'files')
                .map((field) => field['key'].toString())
                .toSet(),
          );
      await ref.read(registrySubmissionsProvider.notifier).reload();
    } on ApiException catch (error) {
      if (!mounted) return;
      setState(() {
        _error = error.message;
        _busy = false;
      });
      return;
    }

    if (!mounted) return;
    context.goNamed(AppRoutes.sellTab);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: const Text('Set up listing'),
        leading: IconButton(
          onPressed: () => context.goNamed(AppRoutes.sellTab),
          icon: const Icon(Icons.arrow_back),
        ),
      ),
      body: FutureBuilder<Map<String, dynamic>>(
        future: _formFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState != ConnectionState.done) {
            return const Center(
              child: CircularProgressIndicator(strokeWidth: 2),
            );
          }
          if (snapshot.hasError || snapshot.data == null) {
            final error = snapshot.error;
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(AppSpacing.lg),
                child: Text(
                  error is ApiException
                      ? error.message
                      : 'Could not load the company setup form.',
                  textAlign: TextAlign.center,
                  style: AppTypography.body(color: AppColors.error),
                ),
              ),
            );
          }

          final data = snapshot.data!;
          final form = Map<String, dynamic>.from(data['form'] as Map);
          final fields = _fields(form);
          final industries = _mapRows(data['industries']);
          final categories = _mapRows(data['categories']);

          return Form(
            key: _formKey,
            child: ListView(
              padding: const EdgeInsets.fromLTRB(
                AppSpacing.screen,
                AppSpacing.sm,
                AppSpacing.screen,
                AppSpacing.lg,
              ),
              children: [
                Text(
                  form['title']?.toString() ?? 'Company listing setup',
                  style: AppTypography.title(),
                ),
                if (form['description']?.toString().isNotEmpty == true) ...[
                  const SizedBox(height: AppSpacing.xs),
                  Text(
                    form['description'].toString(),
                    style: AppTypography.bodySmall(),
                  ),
                ],
                const SizedBox(height: AppSpacing.md),
                for (var index = 0; index < fields.length; index++) ...[
                  if ((fields[index]['section']?.toString().isNotEmpty ??
                          false) &&
                      (index == 0 ||
                          fields[index]['section'] !=
                              fields[index - 1]['section']))
                    Padding(
                      padding: const EdgeInsets.only(
                        top: AppSpacing.sm,
                        bottom: AppSpacing.xs,
                      ),
                      child: Text(
                        fields[index]['section'].toString(),
                        style: AppTypography.title(),
                      ),
                    ),
                  Padding(
                    padding: const EdgeInsets.only(bottom: AppSpacing.md),
                    child: _buildField(fields[index], industries, categories),
                  ),
                ],
                if (_error != null) ...[
                  Text(
                    _error!,
                    style: AppTypography.body(color: AppColors.error),
                  ),
                  const SizedBox(height: AppSpacing.sm),
                ],
                PrimaryButton(
                  label: 'Submit for admin review',
                  busy: _busy,
                  onPressed: _busy ? null : () => _submit(data),
                ),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildField(
    Map<String, dynamic> field,
    List<Map<String, dynamic>> industries,
    List<Map<String, dynamic>> categories,
  ) {
    final key = field['key']?.toString() ?? '';
    final label = field['label']?.toString() ?? '';
    final type = field['type']?.toString() ?? 'text';
    final required = field['required'] == true;
    final value = _answers[key]?.toString() ?? '';

    if (type == 'industry' || type == 'category' || type == 'business_type') {
      final source = type == 'industry'
          ? industries
          : type == 'category'
          ? categories
          : const <Map<String, dynamic>>[];
      final options = type == 'business_type'
          ? const {
              'asset_sale': 'Asset sale',
              'share_sale': 'Share sale',
              'franchise': 'Franchise',
              'partnership_interest': 'Partnership interest',
              'other': 'Other',
            }
          : {
              for (final row in source)
                row['id'].toString(): row['name']?.toString() ?? '',
            };
      final entries = type == 'category'
          ? options.entries.where((entry) {
              final row = categories.firstWhere(
                (item) => item['id'].toString() == entry.key,
                orElse: () => <String, dynamic>{},
              );
              return _answers['industry_id'] == null ||
                  row['industry_id']?.toString() ==
                      _answers['industry_id'].toString();
            }).toList()
          : options.entries.toList();

      return DropdownButtonFormField<String>(
        key: ValueKey(
          type == 'category' ? '$key-${_answers['industry_id'] ?? ''}' : key,
        ),
        initialValue: value.isEmpty ? null : value,
        isExpanded: true,
        decoration: InputDecoration(labelText: label),
        items: [
          for (final option in entries)
            DropdownMenuItem(
              value: option.key,
              child: Text(option.value, overflow: TextOverflow.ellipsis),
            ),
        ],
        validator: required
            ? (selected) => selected == null ? 'Required' : null
            : null,
        onChanged: (selected) {
          setState(() {
            _answers[key] = selected;
            if (type == 'industry') _answers.remove('category_id');
          });
        },
      );
    }

    if (type == 'select' || type == 'radio') {
      final options = _options(field['options']);
      return DropdownButtonFormField<String>(
        key: ValueKey(key),
        initialValue: value.isEmpty ? null : value,
        isExpanded: true,
        decoration: InputDecoration(labelText: label),
        items: [
          for (final option in options.entries)
            DropdownMenuItem(
              value: option.key,
              child: Text(option.value, overflow: TextOverflow.ellipsis),
            ),
        ],
        validator: required
            ? (selected) => selected == null ? 'Required' : null
            : null,
        onChanged: (selected) => setState(() => _answers[key] = selected),
      );
    }

    if (type == 'checkboxes') {
      final options = _options(field['options']);
      final selected = (_answers[key] is List)
          ? List<String>.from(_answers[key] as List)
          : <String>[];
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: AppTypography.body()),
          for (final option in options.entries)
            CheckboxListTile(
              contentPadding: EdgeInsets.zero,
              dense: true,
              title: Text(option.value),
              value: selected.contains(option.key),
              onChanged: (checked) {
                setState(() {
                  _answers[key] = checked == true
                      ? [...selected, option.key]
                      : selected.where((item) => item != option.key).toList();
                });
              },
            ),
          if (required && selected.isEmpty)
            Text(
              'Choose at least one option.',
              style: AppTypography.caption(color: AppColors.error),
            ),
        ],
      );
    }

    if (type == 'image' || type == 'images') {
      final selected = _images[key] ?? const <XFile>[];
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: AppTypography.body()),
          const SizedBox(height: AppSpacing.xs),
          OutlinedButton.icon(
            onPressed: _busy
                ? null
                : () => _pickImages(key, multiple: type == 'images'),
            icon: const Icon(Icons.add_photo_alternate_outlined),
            label: Text(type == 'images' ? 'Choose images' : 'Choose image'),
          ),
          for (final image in selected)
            Padding(
              padding: const EdgeInsets.only(top: AppSpacing.xxs),
              child: Text(image.name, style: AppTypography.caption()),
            ),
        ],
      );
    }

    if (type == 'file' || type == 'files') {
      final selected = _documents[key] ?? const <PlatformFile>[];
      return Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(label, style: AppTypography.body()),
          const SizedBox(height: AppSpacing.xs),
          OutlinedButton.icon(
            onPressed: _busy
                ? null
                : () => _pickDocuments(key, multiple: type == 'files'),
            icon: const Icon(Icons.attach_file),
            label: Text(
              type == 'files' ? 'Choose documents' : 'Choose document',
            ),
          ),
          for (final file in selected)
            Padding(
              padding: const EdgeInsets.only(top: AppSpacing.xxs),
              child: Text(file.name, style: AppTypography.caption()),
            ),
        ],
      );
    }

    return TextFormField(
      key: ValueKey(key),
      initialValue: value,
      keyboardType: type == 'number'
          ? const TextInputType.numberWithOptions(decimal: true)
          : type == 'email'
          ? TextInputType.emailAddress
          : type == 'url'
          ? TextInputType.url
          : TextInputType.text,
      maxLines: type == 'textarea' ? 4 : 1,
      decoration: InputDecoration(labelText: label),
      validator: (input) {
        if (required && (input == null || input.trim().isEmpty)) {
          return 'Required';
        }
        if (type == 'number' &&
            input != null &&
            input.isNotEmpty &&
            (double.tryParse(input) == null ||
                double.parse(input) < 0 ||
                (key == 'ownership_percentage' && double.parse(input) > 100) ||
                (key == 'number_of_partners' &&
                    double.tryParse(input) !=
                        double.tryParse(input)!.truncateToDouble()))) {
          return 'Enter a valid value for this field';
        }
        if (type == 'email' &&
            input != null &&
            input.isNotEmpty &&
            !input.contains('@')) {
          return 'Enter a valid email address';
        }
        return null;
      },
      onChanged: (input) {
        _answers[key] = type == 'number' && input.isNotEmpty
            ? (double.tryParse(input) ?? input)
            : input;
      },
    );
  }

  List<Map<String, dynamic>> _fields(Map<String, dynamic> form) {
    final raw = form['fields'];
    if (raw is! List) return const [];
    return raw
        .whereType<Map>()
        .map((field) => Map<String, dynamic>.from(field))
        .toList(growable: false);
  }

  List<Map<String, dynamic>> _mapRows(dynamic raw) {
    if (raw is! List) return const [];
    return raw
        .whereType<Map>()
        .map((row) => Map<String, dynamic>.from(row))
        .toList(growable: false);
  }

  Map<String, String> _options(dynamic raw) {
    if (raw is! Map) return const {};
    return {
      for (final entry in raw.entries)
        entry.key.toString(): entry.value.toString(),
    };
  }
}
