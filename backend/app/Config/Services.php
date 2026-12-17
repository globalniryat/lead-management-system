<?php

namespace Config;

use App\Models\LeadModel;
use App\Models\LeadStatusModel;
use App\Services\CurrentUser;
use App\Services\ImportFileReader;
use App\Services\JwtService;
use App\Services\LeadAccessService;
use App\Services\LeadExportService;
use App\Services\LeadImportService;
use App\Services\LeadValidator;
use CodeIgniter\Config\BaseService;

class Services extends BaseService
{
    public static function currentUser(bool $getShared = true): CurrentUser
    {
        if ($getShared) {
            return static::getSharedInstance('currentUser');
        }

        return new CurrentUser();
    }

    public static function jwt(bool $getShared = true): JwtService
    {
        if ($getShared) {
            return static::getSharedInstance('jwt');
        }

        return new JwtService(config(Jwt::class));
    }

    public static function leadValidator(bool $getShared = true): LeadValidator
    {
        if ($getShared) {
            return static::getSharedInstance('leadValidator');
        }

        return new LeadValidator(model(LeadModel::class));
    }

    public static function leadAccess(bool $getShared = true): LeadAccessService
    {
        if ($getShared) {
            return static::getSharedInstance('leadAccess');
        }

        return new LeadAccessService(model(LeadModel::class), static::currentUser());
    }

    public static function leadImport(bool $getShared = true): LeadImportService
    {
        if ($getShared) {
            return static::getSharedInstance('leadImport');
        }

        return new LeadImportService(new ImportFileReader(), model(LeadModel::class), model(LeadStatusModel::class), static::leadValidator());
    }

    public static function leadExport(bool $getShared = true): LeadExportService
    {
        if ($getShared) {
            return static::getSharedInstance('leadExport');
        }

        return new LeadExportService(model(LeadModel::class));
    }
}
