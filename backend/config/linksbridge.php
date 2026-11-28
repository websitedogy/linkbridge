<?php

return [
    'media_disk' => env('AWS_BUCKET') ? 's3' : env('LISTING_MEDIA_DISK', 'public'),
    'private_media_disk' => env('PRIVATE_MEDIA_DISK', env('AWS_BUCKET') ? 's3' : 'local'),
];
