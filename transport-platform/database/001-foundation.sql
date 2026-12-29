SET XACT_ABORT ON;
BEGIN TRANSACTION;

EXEC(N'CREATE SCHEMA core');
EXEC(N'CREATE SCHEMA transport');
EXEC(N'CREATE SCHEMA payment');
EXEC(N'CREATE SCHEMA integration');

CREATE TABLE core.Organization (
    Id uniqueidentifier NOT NULL PRIMARY KEY,
    Name nvarchar(200) NOT NULL
);

CREATE TABLE core.Location (
    Id uniqueidentifier NOT NULL PRIMARY KEY,
    Name nvarchar(200) NOT NULL
);

CREATE TABLE transport.Waybill (
    Id uniqueidentifier NOT NULL PRIMARY KEY,
    OrganizationId uniqueidentifier NOT NULL REFERENCES core.Organization(Id),
    CarrierId uniqueidentifier NOT NULL REFERENCES core.Organization(Id),
    CargoOwnerId uniqueidentifier NOT NULL REFERENCES core.Organization(Id),
    OriginId uniqueidentifier NOT NULL REFERENCES core.Location(Id),
    DestinationId uniqueidentifier NOT NULL REFERENCES core.Location(Id),
    Number nvarchar(40) NOT NULL,
    Serial nvarchar(40) NOT NULL,
    IssuedOn date NOT NULL,
    WeightKg decimal(12,3) NOT NULL CHECK (WeightKg > 0),
    GrossRial bigint NOT NULL CHECK (GrossRial > 0),
    Stage varchar(16) NOT NULL DEFAULT 'working'
        CHECK (Stage IN ('working','ready','queue','suspended','paid')),
    Version rowversion NOT NULL,
    CONSTRAINT UQ_Waybill_Organization_Id UNIQUE (OrganizationId, Id),
    CONSTRAINT UQ_Waybill_Organization_Number_Serial UNIQUE (OrganizationId, Number, Serial),
    CONSTRAINT CK_Waybill_Number_Serial CHECK (LEN(LTRIM(RTRIM(Number))) > 0 AND LEN(LTRIM(RTRIM(Serial))) > 0)
);

CREATE INDEX IX_Waybill_Organization_Stage_Date ON transport.Waybill
    (OrganizationId, Stage, IssuedOn DESC, Id);

COMMIT TRANSACTION;
